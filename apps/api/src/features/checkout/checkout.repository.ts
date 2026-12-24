import { db, type Transaction } from '@/db';
import { user } from '@/db/auth.schema';
import { bookingSeats } from '@/db/booking-seats.schema';
import { bookingSnacks } from '@/db/booking-snacks.schema';
import { bookings } from '@/db/bookings.schema';
import { cinemas } from '@/db/cinemas.schema';
import { movies } from '@/db/movies.schema';
import { payments } from '@/db/payments.schema';
import { showtimes } from '@/db/showtimes.schema';
import { stripeEvents } from '@/db/stripe-events.schema';
import { callStripe } from '@/lib/stripe';
import { pointsFor } from '@repo/shared';
import { and, eq, inArray, sql } from 'drizzle-orm';

const joined = () =>
  db
    .select({
      payment: payments,
      booking: bookings,
      showtime: { id: showtimes.id, startsAt: showtimes.startsAt },
      movieTitle: movies.title,
      movieImage: movies.posterUrl,
      cinemaName: cinemas.name,
      seller: {
        accountId: cinemas.stripeAccountId,
        cardPayments: cinemas.stripeCardPayments
      },
      customerEmail: user.email
    })
    .from(payments)
    .innerJoin(bookings, eq(bookings.id, payments.bookingId))
    .innerJoin(showtimes, eq(showtimes.id, bookings.showtimeId))
    .innerJoin(movies, eq(movies.id, showtimes.movieId))
    .innerJoin(cinemas, eq(cinemas.id, bookings.cinemaId))
    .innerJoin(user, eq(user.id, payments.userId))
    .$dynamic();

const withLines = async (row: Awaited<ReturnType<typeof joined>>[number] | undefined) => {
  if (!row) return null;
  const [seats, snacks] = await Promise.all([
    db.select().from(bookingSeats).where(eq(bookingSeats.bookingId, row.booking.id)),
    db.select().from(bookingSnacks).where(eq(bookingSnacks.paymentId, row.payment.id))
  ]);
  return { ...row, seats, snacks };
};

export type PaymentRow = NonNullable<Awaited<ReturnType<typeof withLines>>>;

export const findById = async (id: string) =>
  withLines((await joined().where(eq(payments.id, id)).limit(1))[0]);

export const saveSession = (id: string, stripeSessionId: string, stripeAccountId: string) =>
  db.update(payments).set({ stripeSessionId, stripeAccountId }).where(eq(payments.id, id));

/** Marks a payment paid once. A Stripe payment can still arrive just after its hold has run out. */
export const markPaid = async (tx: Transaction, id: string, paymentIntentId: string | null) => {
  const [row] = await tx
    .update(payments)
    .set({
      status: 'paid',
      paidAt: new Date().toISOString(),
      stripePaymentIntentId: paymentIntentId
    })
    .where(
      and(
        eq(payments.id, id),
        paymentIntentId
          ? inArray(payments.status, ['pending', 'failed'])
          : eq(payments.status, 'pending')
      )
    )
    .returning();
  return row ?? null;
};

export const lockBooking = async (tx: Transaction, id: string) => {
  const [row] = await tx.select().from(bookings).where(eq(bookings.id, id)).for('update').limit(1);
  return row ?? null;
};

/** Takes the seats back if nobody else has them. The unique index refuses when somebody does. */
export const confirmBooking = async (tx: Transaction, id: string) => {
  await tx.update(bookingSeats).set({ released: false }).where(eq(bookingSeats.bookingId, id));
  await tx
    .update(bookings)
    .set({ status: 'confirmed', holdExpiresAt: null })
    .where(eq(bookings.id, id));
};

export const setFulfilment = (tx: Transaction, id: string, fulfilment: 'seat' | 'counter') =>
  tx.update(bookings).set({ fulfilment }).where(eq(bookings.id, id));

export const addPoints = (tx: Transaction, userId: string, points: number) =>
  tx
    .update(user)
    .set({ loyaltyPoints: sql`greatest(0, ${user.loyaltyPoints} + ${points})` })
    .where(eq(user.id, userId));

type StripeCharge = {
  id: string;
  stripePaymentIntentId: string | null;
  stripeAccountId: string | null;
};

/** The refund leaves the cinema's balance, and NextGen gives back the same share of its fee. */
const refundStripe = async (payment: StripeCharge, amount: number) => {
  const { id, stripePaymentIntentId, stripeAccountId } = payment;
  if (!stripePaymentIntentId || !stripeAccountId) {
    throw new Error('This card payment has no Stripe reference to refund');
  }
  await callStripe((client) =>
    client.refunds.create(
      { payment_intent: stripePaymentIntentId, amount, refund_application_fee: true },
      { stripeAccount: stripeAccountId, idempotencyKey: `refund-${id}-${amount}` }
    )
  );
};

/** Sends back a share of every paid payment on a booking, with the points it earned, and returns the total in cents. */
export const refundBookingPayments = async (
  tx: Transaction,
  bookingId: string,
  percent: number
) => {
  const paid = await tx
    .select()
    .from(payments)
    .where(and(eq(payments.bookingId, bookingId), eq(payments.status, 'paid')))
    .for('update');
  let total = 0;
  for (const payment of paid) {
    const amount = Math.round((payment.totalCents * percent) / 100);
    if (amount > 0 && payment.provider === 'stripe') {
      await refundStripe(payment, amount);
    }
    await tx
      .update(payments)
      .set({ refundedCents: amount, status: amount === payment.totalCents ? 'refunded' : 'paid' })
      .where(eq(payments.id, payment.id));
    await addPoints(tx, payment.userId, -pointsFor(amount));
    total += amount;
  }
  await tx
    .update(payments)
    .set({ status: 'failed' })
    .where(and(eq(payments.bookingId, bookingId), eq(payments.status, 'pending')));
  return total;
};

/** Money that arrived for seats or snacks we can no longer give is sent straight back. */
export const refundLatePayment = async (
  payment: typeof payments.$inferSelect,
  intentId: string | null
) => {
  const { id, totalCents } = payment;
  if (intentId) await refundStripe({ ...payment, stripePaymentIntentId: intentId }, totalCents);
  await db
    .update(payments)
    .set({
      status: 'refunded',
      refundedCents: totalCents,
      paidAt: new Date().toISOString(),
      stripePaymentIntentId: intentId
    })
    .where(eq(payments.id, id));
};

const byCharge = (accountId: string, intentId: string) =>
  and(eq(payments.stripeAccountId, accountId), eq(payments.stripePaymentIntentId, intentId));

export const findByCharge = async (accountId: string, intentId: string) => {
  const [row] = await db.select().from(payments).where(byCharge(accountId, intentId)).limit(1);
  return row ?? null;
};

export const lockPayment = async (tx: Transaction, id: string) => {
  const [row] = await tx.select().from(payments).where(eq(payments.id, id)).for('update').limit(1);
  return row ?? null;
};

export const setRefunded = (tx: Transaction, id: string, refundedCents: number, full: boolean) =>
  tx
    .update(payments)
    .set({ refundedCents, status: full ? 'refunded' : 'paid' })
    .where(eq(payments.id, id));

export const setDispute = (accountId: string, intentId: string, disputeStatus: string) =>
  db.update(payments).set({ disputeStatus }).where(byCharge(accountId, intentId));

/** False when this event was handled before. */
export const claimEvent = async (id: string, type: string) => {
  const rows = await db
    .insert(stripeEvents)
    .values({ id, type })
    .onConflictDoNothing()
    .returning({ id: stripeEvents.id });
  return rows.length === 1;
};

export const forgetEvent = (id: string) => db.delete(stripeEvents).where(eq(stripeEvents.id, id));

export const transaction = <T>(run: (tx: Transaction) => Promise<T>) => db.transaction(run);
