import { db, type Transaction } from '@/db';
import { user } from '@/db/auth.schema';
import { bookingSeats } from '@/db/booking-seats.schema';
import { bookingSnacks } from '@/db/booking-snacks.schema';
import { bookings } from '@/db/bookings.schema';
import { cinemas } from '@/db/cinemas.schema';
import { movies } from '@/db/movies.schema';
import { payments } from '@/db/payments.schema';
import { screens } from '@/db/screens.schema';
import { showtimes } from '@/db/showtimes.schema';
import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  lt,
  or,
  sql,
  type SQL
} from 'drizzle-orm';

const joined = () =>
  db
    .select({
      booking: bookings,
      startsAt: showtimes.startsAt,
      format: showtimes.format,
      screenName: screens.name,
      customer: { name: user.name, email: user.email },
      movie: {
        title: movies.title,
        slug: movies.slug,
        certificate: movies.certificate,
        durationMinutes: movies.durationMinutes,
        posterUrl: movies.posterUrl,
        stillUrl: movies.stillUrl,
        accent: movies.accent,
        titleLayout: movies.titleLayout
      },
      cinema: { id: cinemas.id, name: cinemas.name, address: cinemas.address, city: cinemas.city }
    })
    .from(bookings)
    .innerJoin(showtimes, eq(showtimes.id, bookings.showtimeId))
    .innerJoin(screens, eq(screens.id, showtimes.screenId))
    .innerJoin(movies, eq(movies.id, showtimes.movieId))
    .innerJoin(cinemas, eq(cinemas.id, bookings.cinemaId))
    .innerJoin(user, eq(user.id, bookings.userId))
    .$dynamic();

type JoinedRow = Awaited<ReturnType<typeof joined>>[number];

const attachLines = async (rows: JoinedRow[]) => {
  const ids = rows.map((r) => r.booking.id);
  if (!ids.length) return [];
  const [seatRows, snackRows, paymentRows] = await Promise.all([
    db.select().from(bookingSeats).where(inArray(bookingSeats.bookingId, ids)),
    db.select().from(bookingSnacks).where(inArray(bookingSnacks.bookingId, ids)),
    db
      .select()
      .from(payments)
      .where(inArray(payments.bookingId, ids))
      .orderBy(asc(payments.createdAt))
  ]);
  return rows.map((row) => ({
    ...row,
    seats: seatRows.filter((s) => s.bookingId === row.booking.id),
    snacks: snackRows.filter((s) => s.bookingId === row.booking.id),
    payments: paymentRows.filter((p) => p.bookingId === row.booking.id)
  }));
};

export type FullBooking = Awaited<ReturnType<typeof attachLines>>[number];

const findOne = async (where: SQL) =>
  (await attachLines(await joined().where(where).limit(1)))[0] ?? null;

export const findById = (id: string) => findOne(eq(bookings.id, id));
export const findByTicket = (ticket: string) =>
  findOne(sql`${bookings.ticketToken} = ${ticket} or ${bookings.code} = ${ticket.toUpperCase()}`);

export const listForUser = async (userId: string) =>
  attachLines(
    await joined()
      .where(
        and(
          eq(bookings.userId, userId),
          inArray(bookings.status, ['pending', 'confirmed', 'cancelled'])
        )
      )
      .orderBy(desc(showtimes.startsAt))
      .limit(100)
  );

export const listManaged = async ({
  cinemaId,
  q,
  status,
  limit,
  offset
}: {
  cinemaId: string | null;
  q?: string;
  status?: 'confirmed' | 'cancelled';
  limit: number;
  offset: number;
}) => {
  const term = q ? `%${q.replace(/[%_\\]/g, '\\$&')}%` : null;
  const where = and(
    cinemaId ? eq(bookings.cinemaId, cinemaId) : undefined,
    status ? eq(bookings.status, status) : inArray(bookings.status, ['confirmed', 'cancelled']),
    term
      ? or(
          ilike(bookings.code, term),
          ilike(user.name, term),
          ilike(user.email, term),
          ilike(movies.title, term)
        )
      : undefined
  );
  const [rows, [totals]] = await Promise.all([
    joined().where(where).orderBy(desc(bookings.createdAt)).limit(limit).offset(offset),
    db
      .select({ total: count() })
      .from(bookings)
      .innerJoin(showtimes, eq(showtimes.id, bookings.showtimeId))
      .innerJoin(movies, eq(movies.id, showtimes.movieId))
      .innerJoin(user, eq(user.id, bookings.userId))
      .where(where)
  ]);
  return { rows: await attachLines(rows), total: totals?.total ?? 0 };
};

export const expire = async (tx: Transaction, where: SQL | undefined) => {
  const rows = await tx
    .update(bookings)
    .set({ status: 'expired' })
    .where(and(eq(bookings.status, 'pending'), where))
    .returning({ id: bookings.id });
  const ids = rows.map((r) => r.id);
  if (!ids.length) return;
  await tx.update(bookingSeats).set({ released: true }).where(inArray(bookingSeats.bookingId, ids));
  await tx
    .update(payments)
    .set({ status: 'failed' })
    .where(and(inArray(payments.bookingId, ids), eq(payments.status, 'pending')));
};

const pastHold = lt(bookings.holdExpiresAt, sql`now()`);

/** Runs before every read of free seats, so it only writes when a hold has really run out. */
export const releaseExpiredHolds = async () => {
  const [late] = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(and(eq(bookings.status, 'pending'), pastHold))
    .limit(1);
  if (late) await db.transaction((tx) => expire(tx, pastHold));
};

/** Stripe needs a checkout to stay open for 30 minutes, so the seats wait as long as it does. */
export const extendHold = (id: string, holdExpiresAt: string) =>
  db
    .update(bookings)
    .set({ holdExpiresAt })
    .where(and(eq(bookings.id, id), eq(bookings.status, 'pending')));

export const releaseHold = (bookingId: string, userId: string) =>
  db.transaction((tx) => expire(tx, and(eq(bookings.id, bookingId), eq(bookings.userId, userId))));

type NewHold = {
  booking: typeof bookings.$inferInsert;
  seats: Omit<typeof bookingSeats.$inferInsert, 'bookingId' | 'showtimeId'>[];
  payment: Omit<typeof payments.$inferInsert, 'bookingId'>;
  snacks: Omit<typeof bookingSnacks.$inferInsert, 'bookingId' | 'paymentId'>[];
};

const insertPayment = async (
  tx: Transaction,
  bookingId: string,
  payment: NewHold['payment'],
  snacks: NewHold['snacks']
) => {
  const [row] = await tx
    .insert(payments)
    .values({ ...payment, bookingId })
    .returning({ id: payments.id });
  if (!row) throw new Error('Payment was not created');
  if (snacks.length) {
    await tx
      .insert(bookingSnacks)
      .values(snacks.map((s) => ({ ...s, bookingId, paymentId: row.id })));
  }
  return row.id;
};

export class SeatsTakenError extends Error {
  constructor(public seats: string[]) {
    super('Seats are taken');
  }
}

/** The unique index on (showtime, seat) is what stops two people buying one seat. */
export const createHold = ({ booking, seats, payment, snacks }: NewHold) =>
  db.transaction(async (tx) => {
    await expire(
      tx,
      and(eq(bookings.userId, booking.userId), eq(bookings.showtimeId, booking.showtimeId))
    );
    const [created] = await tx.insert(bookings).values(booking).returning({ id: bookings.id });
    if (!created) throw new Error('Booking was not created');
    const held = await tx
      .insert(bookingSeats)
      .values(
        [...seats]
          .sort((a, b) => a.seat.localeCompare(b.seat))
          .map((s) => ({ ...s, bookingId: created.id, showtimeId: booking.showtimeId }))
      )
      .onConflictDoNothing()
      .returning({ seat: bookingSeats.seat });
    if (held.length !== seats.length) {
      const got = held.map((h) => h.seat);
      throw new SeatsTakenError(seats.map((s) => s.seat).filter((s) => !got.includes(s)));
    }
    return {
      bookingId: created.id,
      paymentId: await insertPayment(tx, created.id, payment, snacks)
    };
  });

export const createSnackOrder = (
  bookingId: string,
  payment: NewHold['payment'],
  snacks: NewHold['snacks']
) =>
  db.transaction(async (tx) => {
    await tx
      .update(payments)
      .set({ status: 'failed' })
      .where(
        and(
          eq(payments.bookingId, bookingId),
          eq(payments.kind, 'snacks'),
          eq(payments.status, 'pending')
        )
      );
    return insertPayment(tx, bookingId, payment, snacks);
  });

export const lockForCancel = async (tx: Transaction, id: string) => {
  const [row] = await tx.select().from(bookings).where(eq(bookings.id, id)).for('update').limit(1);
  return row ?? null;
};

export const markCancelled = async (
  tx: Transaction,
  id: string,
  values: { cancelReason: string; refundedCents: number }
) => {
  await tx
    .update(bookings)
    .set({ ...values, status: 'cancelled', cancelledAt: new Date().toISOString() })
    .where(eq(bookings.id, id));
  await tx.update(bookingSeats).set({ released: true }).where(eq(bookingSeats.bookingId, id));
};

/** Returns false when somebody has already used this ticket, even if two doors scan it at once. */
export const checkIn = async (id: string) => {
  const rows = await db
    .update(bookings)
    .set({ checkedInAt: new Date().toISOString() })
    .where(and(eq(bookings.id, id), eq(bookings.status, 'confirmed'), isNull(bookings.checkedInAt)))
    .returning({ id: bookings.id });
  return rows.length === 1;
};

export const transaction = <T>(run: (tx: Transaction) => Promise<T>) => db.transaction(run);
