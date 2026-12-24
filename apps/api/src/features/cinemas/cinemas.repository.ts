import { db } from '@/db';
import { bookingSeats } from '@/db/booking-seats.schema';
import { cinemas } from '@/db/cinemas.schema';
import { screens } from '@/db/screens.schema';
import { showtimes } from '@/db/showtimes.schema';
import { and, asc, eq, getTableColumns, gt, inArray, type SQL } from 'drizzle-orm';
import type { CinemaSchema } from './cinemas.types';

const {
  createdAt: _createdAt,
  stripeAccountId: _stripeAccountId,
  stripeCardPayments: _stripeCardPayments,
  stripeRequirements: _stripeRequirements,
  ...columns
} = getTableColumns(cinemas);

const list = async (where?: SQL): Promise<CinemaSchema[]> => {
  const rows = await db
    .select(columns)
    .from(cinemas)
    .where(where)
    .orderBy(asc(cinemas.city), asc(cinemas.name));
  if (!rows.length) return [];
  const allScreens = await db
    .select()
    .from(screens)
    .where(
      inArray(
        screens.cinemaId,
        rows.map((r) => r.id)
      )
    )
    .orderBy(asc(screens.name));
  return rows.map((cinema) => ({
    ...cinema,
    screens: allScreens.filter((s) => s.cinemaId === cinema.id)
  }));
};

export const listActive = () => list(eq(cinemas.active, true));
export const listForScope = (cinemaId: string | null) =>
  list(cinemaId ? eq(cinemas.id, cinemaId) : undefined);
export const findBySlug = async (slug: string) => (await list(eq(cinemas.slug, slug)))[0] ?? null;
export const findById = async (id: string) => (await list(eq(cinemas.id, id)))[0] ?? null;

export const insertCinema = async (values: typeof cinemas.$inferInsert) => {
  const [row] = await db.insert(cinemas).values(values).returning({ id: cinemas.id });
  return row?.id ?? null;
};

export const updateCinema = async (id: string, values: Partial<typeof cinemas.$inferInsert>) => {
  const [row] = await db
    .update(cinemas)
    .set(values)
    .where(eq(cinemas.id, id))
    .returning({ id: cinemas.id });
  return row?.id ?? null;
};

export const findScreen = async (id: string) => {
  const [row] = await db.select().from(screens).where(eq(screens.id, id)).limit(1);
  return row ?? null;
};

export const insertScreen = async (values: typeof screens.$inferInsert) => {
  const [row] = await db.insert(screens).values(values).returning();
  return row ?? null;
};

export const updateScreen = async (id: string, values: Partial<typeof screens.$inferInsert>) => {
  const [row] = await db.update(screens).set(values).where(eq(screens.id, id)).returning();
  return row ?? null;
};

export const showtimeCount = (screenId: string) =>
  db.$count(showtimes, eq(showtimes.screenId, screenId));

export const upcomingSoldSeats = async (screenId: string) => {
  const rows = await db
    .selectDistinct({ seat: bookingSeats.seat })
    .from(bookingSeats)
    .innerJoin(showtimes, eq(showtimes.id, bookingSeats.showtimeId))
    .where(
      and(
        eq(showtimes.screenId, screenId),
        eq(bookingSeats.released, false),
        gt(showtimes.startsAt, new Date().toISOString())
      )
    );
  return rows.map((r) => r.seat);
};

export const removeScreen = (id: string) => db.delete(screens).where(eq(screens.id, id));
