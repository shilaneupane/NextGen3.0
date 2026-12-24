import { env } from '@/config/env.config';
import * as bookingsRepository from '@/features/bookings/bookings.repository';
import * as bookingsService from '@/features/bookings/bookings.service';
import * as notificationsRepository from '@/features/notifications/notifications.repository';
import * as payoutsService from '@/features/payouts/payouts.service';
import * as promosRepository from '@/features/promos/promos.repository';
import { NO_CARDS_MESSAGE } from '@/lib/constants';
import { logger } from '@/lib/logger';
import { callStripe, requireStripe } from '@/lib/stripe';
import {
  clockTime,
  compareSeats,
  CURRENCY,
  formatUsd,
  longDay,
  pointsFor,
  STRIPE_HOLD_MINUTES,
  toDate
} from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import type Stripe from 'stripe';
import * as repository from './checkout.repository';
import type { PaymentRow } from './checkout.repository';
import type { PaymentSchema, PaymentStartSchema } from './checkout.types';

const seatNames = (row: PaymentRow) => row.seats.map((s) => s.seat).sort(compareSeats);

const toResponse = (row: PaymentRow): PaymentSchema => ({
  id: row.payment.id,
  number: row.payment.number,
  kind: row.payment.kind,
  provider: row.payment.provider,
  status: row.payment.status,
  subtotalCents: row.payment.subtotalCents,
  discountCents: row.payment.discountCents,
  feeCents: row.payment.feeCents,
  taxCents: row.payment.taxCents,
  totalCents: row.payment.totalCents,
  promoCode: row.payment.promoCode,
  bookingId: row.booking.id,
  bookingCode: row.booking.code,
  showtimeId: row.showtime.id,
  holdExpiresAt: row.payment.kind === 'tickets' ? row.booking.holdExpiresAt : null,
  movieTitle: row.movieTitle,
  cinemaName: row.cinemaName,
  startsAt: row.showtime.startsAt,
  seats: seatNames(row),
  snacks: row.snacks.map(({ name, size, flavour, qty, unitPriceCents }) => ({
    name,
    size,
    flavour,
    qty,
    unitPriceCents
  }))
});

const loadOwned = async (userId: string, id: string) => {
  await bookingsRepository.releaseExpiredHolds();
  const row = await repository.findById(id);
  if (!row || row.payment.userId !== userId) {
    throw new HTTPException(404, { message: 'Payment not found' });
  }
  return row;
};

const assertPayable = (row: PaymentRow) => {
  if (row.payment.status !== 'pending') {
    throw new HTTPException(409, {
      message:
        row.payment.status === 'paid'
          ? 'This is already paid'
          : 'Your seats were released because time ran out. Choose them again'
    });
  }
};

class CannotDeliverError extends Error {}

const isUniqueViolation = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  (('code' in error && error.code === '23505') ||
    ('cause' in error && isUniqueViolation(error.cause)));

/** Everything that follows a successful payment. Safe to call twice for the same payment. */
const fulfil = async (paymentId: string, paymentIntentId: string | null = null) => {
  const row = await repository.findById(paymentId);
  if (!row) return;
  let paid: Awaited<ReturnType<typeof repository.markPaid>>;
  try {
    paid = await repository.transaction(async (tx) => {
      const payment = await repository.markPaid(tx, paymentId, paymentIntentId);
      if (!payment) return null;
      const booking = await repository.lockBooking(tx, payment.bookingId);
      const deliverable =
        payment.kind === 'tickets'
          ? booking?.status === 'pending' || booking?.status === 'expired'
          : booking?.status === 'confirmed';
      if (!booking || !deliverable) throw new CannotDeliverError();
      if (payment.kind === 'tickets') await repository.confirmBooking(tx, booking.id);
      else await repository.setFulfilment(tx, booking.id, payment.fulfilment);
      if (payment.promoId) await promosRepository.countRedemption(tx, payment.promoId);
      await repository.addPoints(tx, payment.userId, pointsFor(payment.totalCents));
      return payment;
    });
  } catch (error) {
    if (!(error instanceof CannotDeliverError) && !isUniqueViolation(error)) throw error;
    await repository.refundLatePayment(row.payment, paymentIntentId);
    logger.warn({ paymentId }, 'Payment arrived too late and was refunded');
    return;
  }
  if (!paid) return;

  const when = `${longDay(row.showtime.startsAt)}, ${clockTime(row.showtime.startsAt)}`;
  const seats = seatNames(row).join(', ');
  await notificationsRepository.insert({
    userId: paid.userId,
    title:
      paid.kind === 'tickets' ? `You're going to ${row.movieTitle}` : 'Snacks added to your ticket',
    body:
      paid.kind === 'tickets'
        ? `${when} at ${row.cinemaName}. Seats ${seats}.`
        : `${row.movieTitle}, ${when}. ${paid.fulfilment === 'seat' ? 'We bring them to your seat.' : 'Collect them at the snack counter.'}`,
    href: `/tickets/${row.booking.id}`
  });
  await bookingsService.emailTicket(row.booking.id);
  logger.info({ paymentId, provider: paid.provider }, 'Payment fulfilled');
};

export const getPayment = async (userId: string, id: string) =>
  toResponse(await loadOwned(userId, id));

const MIN_CHECKOUT_MS = 30.5 * 60_000;

/** A direct charge: the cinema's own Stripe account takes the payment, and the booking fee goes to NextGen. */
const createStripeSession = async (row: PaymentRow) => {
  const { payment, booking, seller } = row;
  const { accountId } = seller;
  if (!accountId || seller.cardPayments !== 'active') {
    throw new HTTPException(409, { message: NO_CARDS_MESSAGE });
  }
  let { holdExpiresAt } = booking;
  if (
    payment.kind === 'tickets' &&
    holdExpiresAt &&
    toDate(holdExpiresAt).getTime() - Date.now() < MIN_CHECKOUT_MS
  ) {
    holdExpiresAt = new Date(Date.now() + STRIPE_HOLD_MINUTES * 60_000).toISOString();
    await bookingsRepository.extendHold(booking.id, holdExpiresAt);
  }
  const metadata = { paymentId: payment.id };
  const snackCount = row.snacks.reduce((sum, s) => sum + s.qty, 0);
  const snackText = snackCount ? `${snackCount} snack${snackCount === 1 ? '' : 's'}` : null;
  const seatText = `Seats ${seatNames(row).join(', ')}`;
  const backTo =
    payment.kind === 'tickets'
      ? `/book/${row.showtime.id}?seats=${seatNames(row).join(',')}&step=${snackCount ? 'snacks' : 'seats'}`
      : `/tickets/${booking.id}/snacks`;
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: 'payment',
    customer_email: row.customerEmail,
    client_reference_id: payment.id,
    metadata,
    payment_intent_data: {
      metadata,
      ...(payment.feeCents ? { application_fee_amount: payment.feeCents } : {})
    },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: CURRENCY,
          unit_amount: payment.totalCents,
          product_data: {
            name: payment.kind === 'tickets' ? row.movieTitle : `Snacks for ${row.movieTitle}`,
            description: [
              `${longDay(row.showtime.startsAt)}, ${clockTime(row.showtime.startsAt)}`,
              row.cinemaName,
              payment.kind === 'tickets' ? seatText : null,
              snackText,
              'Fees and tax included'
            ]
              .filter(Boolean)
              .join('. '),
            ...(row.movieImage.startsWith('https://') ? { images: [row.movieImage] } : {})
          }
        }
      }
    ],
    ...(holdExpiresAt && payment.kind === 'tickets'
      ? { expires_at: Math.floor(toDate(holdExpiresAt).getTime() / 1000) }
      : {}),
    success_url: `${env.FRONTEND_URL}/pay/${payment.id}?returned=1`,
    cancel_url: `${env.FRONTEND_URL}${backTo}`
  };
  const session = await callStripe((client) =>
    client.checkout.sessions.create(params, {
      stripeAccount: accountId,
      idempotencyKey: `checkout-${payment.id}-${holdExpiresAt ?? ''}-${payment.stripeSessionId ?? 'first'}`
    })
  );
  await repository.saveSession(payment.id, session.id, accountId);
  return session.url;
};

const findStripeSession = async ({ payment }: PaymentRow) => {
  const { stripeSessionId, stripeAccountId } = payment;
  if (!stripeSessionId || !stripeAccountId) return null;
  return callStripe((client) =>
    client.checkout.sessions.retrieve(stripeSessionId, {}, { stripeAccount: stripeAccountId })
  );
};

export const startPayment = async (userId: string, id: string): Promise<PaymentStartSchema> => {
  const row = await loadOwned(userId, id);
  assertPayable(row);
  if (row.payment.provider === 'free') {
    await fulfil(id);
    return { mode: 'free', url: null };
  }
  if (row.payment.provider === 'demo') return { mode: 'demo', url: null };
  const open = await findStripeSession(row);
  if (open?.status === 'open') return { mode: 'stripe', url: open.url };
  return { mode: 'stripe', url: await createStripeSession(row) };
};

export const payDemo = async (userId: string, id: string, outcome: 'approve' | 'decline') => {
  if (!env.demoPaymentsEnabled)
    throw new HTTPException(403, { message: 'Demo payments are turned off' });
  const row = await loadOwned(userId, id);
  assertPayable(row);
  if (row.payment.provider !== 'demo') {
    throw new HTTPException(400, { message: 'This has to be paid through Stripe' });
  }
  if (outcome === 'decline') {
    throw new HTTPException(400, {
      message: 'The card was declined. Nothing was charged. Try another card'
    });
  }
  await fulfil(id);
  return getPayment(userId, id);
};

type Settled = {
  paymentId: string | undefined;
  accountId: string | null | undefined;
  intentId: string | null;
  amountCents: number | null;
};

/** A cinema can make payments of its own in Stripe, so the account and the amount have to match ours. */
const settle = async ({ paymentId, accountId, intentId, amountCents }: Settled) => {
  const row = paymentId ? await repository.findById(paymentId) : null;
  if (!row || !intentId) return;
  if (row.payment.stripeAccountId !== accountId || row.payment.totalCents !== amountCents) {
    logger.error({ paymentId, accountId, intentId }, 'A Stripe payment does not match its booking');
    return;
  }
  await fulfil(row.payment.id, intentId);
};

const idOf = (value: string | { id: string } | null) =>
  typeof value === 'string' ? value : (value?.id ?? null);

const settleSession = async (
  session: Stripe.Checkout.Session,
  accountId: string | null | undefined
) => {
  if (session.payment_status !== 'paid') return;
  await settle({
    paymentId: session.metadata?.paymentId,
    accountId,
    intentId: idOf(session.payment_intent),
    amountCents: session.amount_total
  });
};

/** Asks Stripe directly when the customer returns, so tickets arrive even if the webhook is late. */
export const confirmPayment = async (userId: string, id: string) => {
  const row = await loadOwned(userId, id);
  if (row.payment.status !== 'paid') {
    const session = await findStripeSession(row);
    if (session) await settleSession(session, row.payment.stripeAccountId);
  }
  return getPayment(userId, id);
};

/** Also covers refunds the cinema makes in its own Stripe dashboard: a full one ends the booking. */
const syncRefund = async (charge: Stripe.Charge, accountId: string) => {
  const intentId = idOf(charge.payment_intent);
  const found = intentId ? await repository.findByCharge(accountId, intentId) : null;
  if (!found) return;
  await repository.transaction(async (tx) => {
    const booking = await repository.lockBooking(tx, found.bookingId);
    const payment = await repository.lockPayment(tx, found.id);
    if (!booking || payment?.status !== 'paid') return;
    const extra = charge.amount_refunded - payment.refundedCents;
    if (extra <= 0) return;
    const full = charge.amount_refunded >= payment.totalCents;
    await repository.setRefunded(tx, payment.id, charge.amount_refunded, full);
    await repository.addPoints(tx, payment.userId, -pointsFor(extra));
    if (full && payment.kind === 'tickets' && booking.status === 'confirmed') {
      await bookingsRepository.markCancelled(tx, booking.id, {
        cancelReason: 'The cinema refunded it.',
        refundedCents: charge.amount_refunded
      });
    }
  });
};

const recordDispute = async (dispute: Stripe.Dispute, accountId: string, opened: boolean) => {
  const intentId = idOf(dispute.payment_intent);
  if (!intentId) return;
  await repository.setDispute(accountId, intentId, dispute.status);
  if (!opened) return;
  await payoutsService.notifySeller(accountId, {
    title: 'A customer disputes a payment',
    body: `${formatUsd(dispute.amount)} is on hold. Answer it in your Stripe dashboard before the deadline.`
  });
};

const handleEvent = async (event: Stripe.Event) => {
  const { account } = event;
  if (!account) return;
  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
      return settleSession(event.data.object, account);
    case 'payment_intent.succeeded': {
      const intent = event.data.object;
      return settle({
        paymentId: intent.metadata.paymentId,
        accountId: account,
        intentId: intent.id,
        amountCents: intent.amount_received
      });
    }
    case 'payment_intent.payment_failed': {
      const intent = event.data.object;
      logger.info(
        { paymentId: intent.metadata.paymentId, reason: intent.last_payment_error?.code },
        'A card was declined. The customer can try again on the Stripe page'
      );
      return;
    }
    case 'charge.refunded':
      return syncRefund(event.data.object, account);
    case 'charge.dispute.created':
      return recordDispute(event.data.object, account, true);
    case 'charge.dispute.closed':
      return recordDispute(event.data.object, account, false);
    case 'payout.failed':
      return payoutsService.notifySeller(account, {
        title: 'A payout to your bank failed',
        body: `${formatUsd(event.data.object.amount)} did not arrive. Check your bank details in Stripe.`
      });
  }
};

/** Account events only carry an id, so the account is read again from Stripe. */
const handleAccountNotice = async (notice: Stripe.V2.Core.EventNotification) => {
  if (!notice.type.startsWith('v2.core.account')) return;
  const account = 'related_object' in notice ? notice.related_object : null;
  if (account && 'id' in account && typeof account.id === 'string') {
    await payoutsService.refreshAccount(account.id);
  }
};

const isAccountNotice = (payload: string) => {
  try {
    const body: unknown = JSON.parse(payload);
    return (
      typeof body === 'object' &&
      body !== null &&
      'object' in body &&
      body.object === 'v2.core.event'
    );
  } catch {
    return false;
  }
};

const readEvent = async (client: Stripe, payload: string, signature: string) => {
  const secret = env.STRIPE_WEBHOOK_SECRET;
  if (isAccountNotice(payload)) {
    const accountSecret = env.STRIPE_ACCOUNT_WEBHOOK_SECRET ?? secret;
    if (!accountSecret) throw new Error('No secret for account events');
    const notice = await client.parseEventNotificationAsync(payload, signature, accountSecret);
    return { id: notice.id, type: notice.type, run: () => handleAccountNotice(notice) };
  }
  if (!secret) throw new Error('No secret for payment events');
  const event = await client.webhooks.constructEventAsync(payload, signature, secret);
  return { id: event.id, type: event.type, run: () => handleEvent(event) };
};

export const handleStripeWebhook = async (payload: string, signature: string | undefined) => {
  const client = requireStripe();
  if (!signature) throw new HTTPException(400, { message: 'Missing Stripe signature' });
  const event = await readEvent(client, payload, signature).catch((error: unknown) => {
    logger.warn({ err: error }, 'Rejected Stripe webhook');
    throw new HTTPException(400, { message: 'Invalid Stripe signature' });
  });
  if (!(await repository.claimEvent(event.id, event.type))) return;
  try {
    await event.run();
  } catch (error) {
    await repository.forgetEvent(event.id);
    throw error;
  }
};
