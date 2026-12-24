import { env } from '@/config/env.config';
import * as notificationsRepository from '@/features/notifications/notifications.repository';
import type { AuthUser } from '@/lib/auth';
import { callStripe } from '@/lib/stripe';
import { assertCinemaAccess } from '@/lib/utils';
import { CURRENCY } from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import { randomUUID } from 'node:crypto';
import * as repository from './payouts.repository';
import type { PayoutsSchema } from './payouts.types';

const RECENT = 10;

const loadSeller = async (staff: AuthUser, cinemaId: string) => {
  assertCinemaAccess(staff, cinemaId);
  const seller = await repository.findSeller(cinemaId);
  if (!seller) throw new HTTPException(404, { message: 'Cinema not found' });
  return seller;
};

/** Reads from Stripe if the account may take cards. Coming back from the sign-up page proves nothing. */
export const refreshAccount = async (accountId: string) => {
  if (!(await repository.isKnownAccount(accountId))) return;
  const account = await callStripe((client) =>
    client.v2.core.accounts.retrieve(accountId, {
      include: ['configuration.merchant', 'requirements']
    })
  );
  const status = account.configuration?.merchant?.capabilities?.card_payments?.status ?? 'pending';
  const waitingForSeller = (account.requirements?.entries ?? [])
    .filter((entry) => entry.awaiting_action_from === 'user')
    .map((entry) => entry.description);
  await repository.saveStatus(accountId, status, waitingForSeller);
};

const sumOf = (amounts: { amount: number; currency: string }[]) =>
  amounts.filter((a) => a.currency === CURRENCY).reduce((sum, a) => sum + a.amount, 0);

export const getOverview = async (staff: AuthUser, cinemaId: string): Promise<PayoutsSchema> => {
  const { accountId } = await loadSeller(staff, cinemaId);
  const payments = await repository.recentPayments(cinemaId, RECENT);
  if (!env.stripeEnabled || !accountId) {
    return {
      state: env.stripeEnabled ? 'none' : 'off',
      requirements: [],
      availableCents: 0,
      onTheWayCents: 0,
      payments,
      payouts: []
    };
  }
  const [balance, payouts] = await Promise.all([
    callStripe((client) => client.balance.retrieve({}, { stripeAccount: accountId })),
    callStripe((client) => client.payouts.list({ limit: RECENT }, { stripeAccount: accountId })),
    refreshAccount(accountId)
  ]);
  const seller = await loadSeller(staff, cinemaId);
  return {
    state: seller.cardPayments === 'active' ? 'active' : 'incomplete',
    requirements: seller.requirements,
    availableCents: sumOf(balance.available),
    onTheWayCents: sumOf(balance.pending),
    payments,
    payouts: payouts.data.map((payout) => ({
      id: payout.id,
      amountCents: payout.amount,
      status: payout.status,
      arrivesAt: new Date(payout.arrival_date * 1000).toISOString()
    }))
  };
};

const createAccount = async (staff: AuthUser, cinema: { id: string; name: string }) => {
  const email = (await repository.findAdminEmail(cinema.id)) ?? staff.email;
  const isPublicSite = env.FRONTEND_URL.startsWith('https://');
  const account = await callStripe((client) =>
    client.v2.core.accounts.create(
      {
        display_name: cinema.name,
        contact_email: email,
        dashboard: 'full',
        identity: { country: env.STRIPE_SELLER_COUNTRY },
        defaults: {
          currency: CURRENCY,
          responsibilities: { fees_collector: 'stripe', losses_collector: 'stripe' },
          ...(isPublicSite ? { profile: { business_url: env.FRONTEND_URL } } : {})
        },
        configuration: {
          merchant: { capabilities: { card_payments: { requested: true } } },
          customer: {}
        },
        metadata: { cinemaId: cinema.id }
      },
      { idempotencyKey: `cinema-account-${cinema.id}` }
    )
  );
  await repository.saveAccount(cinema.id, account.id);
  return (await repository.findSeller(cinema.id))?.accountId ?? account.id;
};

/** Makes a fresh one-time link to Stripe's sign-up page. It is never stored or sent by email. */
export const connect = async (staff: AuthUser, cinemaId: string) => {
  const cinema = await loadSeller(staff, cinemaId);
  const origin = env.STRIPE_RETURN_ORIGIN ?? env.FRONTEND_URL;
  if (!origin.startsWith('https://')) {
    throw new HTTPException(400, {
      message: 'Stripe needs a public https address to return to. Set STRIPE_RETURN_ORIGIN first'
    });
  }
  const accountId = cinema.accountId ?? (await createAccount(staff, cinema));
  const link = await callStripe((client) =>
    client.v2.core.accountLinks.create(
      {
        account: accountId,
        use_case: {
          type: 'account_onboarding',
          account_onboarding: {
            refresh_url: `${origin}/admin/payouts?expired=1`,
            return_url: `${origin}/admin/payouts`
          }
        }
      },
      { idempotencyKey: randomUUID() }
    )
  );
  return { url: link.url };
};

export const notifySeller = async (accountId: string, message: { title: string; body: string }) => {
  const staff = await repository.findStaffIds(accountId);
  await Promise.all(
    staff.map((userId) =>
      notificationsRepository.insert({ userId, ...message, href: '/admin/payouts' })
    )
  );
};
