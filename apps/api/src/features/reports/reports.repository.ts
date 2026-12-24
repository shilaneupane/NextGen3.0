import { db } from '@/db';
import { bookingSnacks } from '@/db/booking-snacks.schema';
import { bookings } from '@/db/bookings.schema';
import { cinemas } from '@/db/cinemas.schema';
import { movies } from '@/db/movies.schema';
import { payments } from '@/db/payments.schema';
import { showtimes } from '@/db/showtimes.schema';
import { CINEMA_TIMEZONE } from '@repo/shared';
import { and, eq, gte, inArray, sql } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

type Scope = { cinemaId?: string; from: Date };

const net = sql<number>`coalesce(sum(${payments.totalCents} - ${payments.refundedCents}), 0)::int`;

const paidIn = ({ cinemaId, from }: Scope) =>
  and(
    inArray(payments.status, ['paid', 'refunded']),
    gte(payments.paidAt, from.toISOString()),
    cinemaId ? eq(bookings.cinemaId, cinemaId) : undefined
  );

const ticketsFor = sql<number>`coalesce(sum(case when ${payments.kind} = 'tickets' and ${bookings.status} = 'confirmed' then (select count(*) from booking_seats bs where bs.booking_id = ${bookings.id}) else 0 end), 0)::int`;

export const totals = async (scope: Scope) => {
  const [row] = await db
    .select({
      netCents: net,
      refundedCents: sql<number>`coalesce(sum(${payments.refundedCents}), 0)::int`,
      ticketsSold: ticketsFor,
      bookings: sql<number>`count(distinct ${bookings.id}) filter (where ${bookings.status} = 'confirmed')::int`,
      cancelled: sql<number>`count(distinct ${bookings.id}) filter (where ${bookings.status} = 'cancelled')::int`
    })
    .from(payments)
    .innerJoin(bookings, eq(bookings.id, payments.bookingId))
    .where(paidIn(scope));
  return row ?? { netCents: 0, refundedCents: 0, ticketsSold: 0, bookings: 0, cancelled: 0 };
};

export const snackSales = async (scope: Scope) => {
  const [row] = await db
    .select({
      cents: sql<number>`coalesce(sum(${bookingSnacks.unitPriceCents} * ${bookingSnacks.qty}), 0)::int`
    })
    .from(bookingSnacks)
    .innerJoin(payments, eq(payments.id, bookingSnacks.paymentId))
    .innerJoin(bookings, eq(bookings.id, bookingSnacks.bookingId))
    .where(and(paidIn(scope), eq(bookings.status, 'confirmed')));
  return row?.cents ?? 0;
};

export const daily = (scope: Scope) => {
  const day = sql<string>`to_char(${payments.paidAt} at time zone '${sql.raw(CINEMA_TIMEZONE)}', 'YYYY-MM-DD')`;
  return db
    .select({ day, netCents: net })
    .from(payments)
    .innerJoin(bookings, eq(bookings.id, payments.bookingId))
    .where(paidIn(scope))
    .groupBy(sql`1`);
};

const shares = (scope: Scope, id: AnyPgColumn, name: AnyPgColumn) =>
  db
    .select({
      id: sql<string>`${id}`,
      name: sql<string>`${name}`,
      netCents: net,
      tickets: ticketsFor
    })
    .from(payments)
    .innerJoin(bookings, eq(bookings.id, payments.bookingId))
    .innerJoin(showtimes, eq(showtimes.id, bookings.showtimeId))
    .innerJoin(movies, eq(movies.id, showtimes.movieId))
    .innerJoin(cinemas, eq(cinemas.id, bookings.cinemaId))
    .where(paidIn(scope))
    .groupBy(id, name)
    .orderBy(sql`3 desc`);

export const byMovie = (scope: Scope) => shares(scope, movies.id, movies.title);
export const byCinema = (scope: Scope) => shares(scope, cinemas.id, cinemas.name);
