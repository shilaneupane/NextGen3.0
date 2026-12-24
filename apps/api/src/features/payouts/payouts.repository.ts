import { db } from '@/db';
import { user } from '@/db/auth.schema';
import { bookings } from '@/db/bookings.schema';
import { cinemas } from '@/db/cinemas.schema';
import { payments } from '@/db/payments.schema';
import { and, desc, eq, inArray, isNull, or } from 'drizzle-orm';

export const findSeller = async (cinemaId: string) => {
  const [row] = await db
    .select({
      id: cinemas.id,
      name: cinemas.name,
      accountId: cinemas.stripeAccountId,
      cardPayments: cinemas.stripeCardPayments,
      requirements: cinemas.stripeRequirements
    })
    .from(cinemas)
    .where(eq(cinemas.id, cinemaId))
    .limit(1);
  return row ?? null;
};

export const canTakeCards = async (cinemaId: string) =>
  (await findSeller(cinemaId))?.cardPayments === 'active';

/** Keeps the first account when two people press Connect at the same moment. */
export const saveAccount = (cinemaId: string, stripeAccountId: string) =>
  db
    .update(cinemas)
    .set({ stripeAccountId })
    .where(and(eq(cinemas.id, cinemaId), isNull(cinemas.stripeAccountId)));

export const saveStatus = (
  stripeAccountId: string,
  stripeCardPayments: string,
  stripeRequirements: string[]
) =>
  db
    .update(cinemas)
    .set({ stripeCardPayments, stripeRequirements })
    .where(eq(cinemas.stripeAccountId, stripeAccountId));

export const isKnownAccount = async (stripeAccountId: string) => {
  const rows = await db
    .select({ id: cinemas.id })
    .from(cinemas)
    .where(eq(cinemas.stripeAccountId, stripeAccountId))
    .limit(1);
  return rows.length === 1;
};

export const findAdminEmail = async (cinemaId: string) => {
  const [row] = await db
    .select({ email: user.email })
    .from(user)
    .where(and(eq(user.cinemaId, cinemaId), eq(user.role, 'admin')))
    .limit(1);
  return row?.email ?? null;
};

/** The admins of every cinema paid through this account, and the super admin. */
export const findStaffIds = async (stripeAccountId: string) => {
  const paidHere = db
    .select({ id: cinemas.id })
    .from(cinemas)
    .where(eq(cinemas.stripeAccountId, stripeAccountId));
  const rows = await db
    .select({ id: user.id })
    .from(user)
    .where(
      or(and(eq(user.role, 'admin'), inArray(user.cinemaId, paidHere)), eq(user.role, 'superadmin'))
    );
  return rows.map((row) => row.id);
};

export const recentPayments = (cinemaId: string, limit: number) =>
  db
    .select({
      id: payments.id,
      number: payments.number,
      bookingCode: bookings.code,
      kind: payments.kind,
      totalCents: payments.totalCents,
      feeCents: payments.feeCents,
      refundedCents: payments.refundedCents,
      disputeStatus: payments.disputeStatus,
      paidAt: payments.paidAt
    })
    .from(payments)
    .innerJoin(bookings, eq(bookings.id, payments.bookingId))
    .where(
      and(
        eq(bookings.cinemaId, cinemaId),
        eq(payments.provider, 'stripe'),
        inArray(payments.status, ['paid', 'refunded'])
      )
    )
    .orderBy(desc(payments.paidAt))
    .limit(limit);
