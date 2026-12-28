import { db } from '@/db';
import { bookingSeats } from '@/db/booking-seats.schema';
import { bookings } from '@/db/bookings.schema';
import { cinemas } from '@/db/cinemas.schema';
import { movies } from '@/db/movies.schema';
import { screens } from '@/db/screens.schema';
import { showtimes } from '@/db/showtimes.schema';
import { and, asc, eq, gt, gte, lt, ne, or, sql, type SQL } from 'drizzle-orm';
import type { ShowtimeSchema } from './showtimes.types';

const seatsTotal = sql<number>`(${screens.rows} * ${screens.cols} - cardinality(${screens.blockedSeats}))::int`;
const seatsTaken = sql<number>`(select count(*)::int from booking_seats bs where bs.showtime_id = ${showtimes.id} and bs.released = false)`;

const columns = {
  id: showtimes.id,
  movieId: showtimes.movieId,
  movieSlug: movies.slug,
  movieTitle: movies.title,
  moviePoster: {
    title: movies.title,
    posterUrl: movies.posterUrl,
    accent: movies.accent,
    titleLayout: movies.titleLayout
  },
  movieCertificate: movies.certificate,
  cinemaId: showtimes.cinemaId,
  cinemaSlug: cinemas.slug,
  cinemaName: cinemas.name,
  cinemaCity: cinemas.city,
  screenId: showtimes.screenId,
  screenName: screens.name,
  format: showtimes.format,
  startsAt: showtimes.startsAt,
  durationMinutes: movies.durationMinutes,
  basePriceCents: showtimes.basePriceCents,
  seatsTotal,
  seatsLeft: sql<number>`greatest(0, ${seatsTotal} - ${seatsTaken})::int`
};

const select = (where: SQL | undefined): Promise<ShowtimeSchema[]> =>
  db
    .select(columns)
    .from(showtimes)
    .innerJoin(movies, eq(movies.id, showtimes.movieId))
    .innerJoin(cinemas, eq(cinemas.id, showtimes.cinemaId))
    .innerJoin(screens, eq(screens.id, showtimes.screenId))
    .where(where)
    .orderBy(asc(showtimes.startsAt), asc(cinemas.name));

type Filters = { movieId?: string; cinemaId?: string; from: Date; to: Date };

const inRange = ({ movieId, cinemaId, from, to }: Filters) => [
  eq(showtimes.cancelled, false),
  gte(showtimes.startsAt, from.toISOString()),
  lt(showtimes.startsAt, to.toISOString()),
  movieId ? eq(showtimes.movieId, movieId) : undefined,
  cinemaId ? eq(showtimes.cinemaId, cinemaId) : undefined
];

export const listPublic = (filters: Filters) =>
  select(and(...inRange(filters), eq(cinemas.active, true), ne(movies.status, 'archived')));

export const listManaged = (filters: Filters) => select(and(...inRange(filters)));

export const findById = async (id: string) => {
  const [row] = await select(and(eq(showtimes.id, id), eq(showtimes.cancelled, false)));
  return row ?? null;
};

export const findSeatMapSource = async (id: string) => {
  const [row] = await db
    .select({
      movie: {
        title: movies.title,
        slug: movies.slug,
        certificate: movies.certificate,
        accent: movies.accent,
        stillUrl: movies.stillUrl,
        posterUrl: movies.posterUrl,
        status: movies.status
      },
      layout: {
        rows: screens.rows,
        cols: screens.cols,
        premiumRows: screens.premiumRows,
        reclinerRows: screens.reclinerRows,
        blockedSeats: screens.blockedSeats
      },
      cinemaActive: cinemas.active,
      cardPayments: cinemas.stripeCardPayments
    })
    .from(showtimes)
    .innerJoin(movies, eq(movies.id, showtimes.movieId))
    .innerJoin(cinemas, eq(cinemas.id, showtimes.cinemaId))
    .innerJoin(screens, eq(screens.id, showtimes.screenId))
    .where(eq(showtimes.id, id))
    .limit(1);
  return row ?? null;
};

/** Seats a customer is still paying for stay open to that same customer, so they can change their order. */
export const takenSeats = async (showtimeId: string, exceptHeldBy?: string) => {
  const rows = await db
    .select({ seat: bookingSeats.seat })
    .from(bookingSeats)
    .innerJoin(bookings, eq(bookings.id, bookingSeats.bookingId))
    .where(
      and(
        eq(bookingSeats.showtimeId, showtimeId),
        eq(bookingSeats.released, false),
        or(ne(bookings.status, 'pending'), gt(bookings.holdExpiresAt, sql`now()`)),
        exceptHeldBy
          ? or(ne(bookings.userId, exceptHeldBy), ne(bookings.status, 'pending'))
          : undefined
      )
    );
  return rows.map((r) => r.seat);
};

/** Shows on the same screen near this time, to stop two films overlapping. */
export const nearby = (screenId: string, around: Date) => {
  const day = 24 * 3_600_000;
  return select(
    and(
      eq(showtimes.screenId, screenId),
      eq(showtimes.cancelled, false),
      gte(showtimes.startsAt, new Date(around.getTime() - day).toISOString()),
      lt(showtimes.startsAt, new Date(around.getTime() + day).toISOString())
    )
  );
};

export const insert = async (values: typeof showtimes.$inferInsert) => {
  const [row] = await db.insert(showtimes).values(values).returning({ id: showtimes.id });
  return row?.id ?? null;
};

export const update = (id: string, values: Partial<typeof showtimes.$inferInsert>) =>
  db.update(showtimes).set(values).where(eq(showtimes.id, id));
