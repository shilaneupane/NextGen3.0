import { env } from '@/config/env.config';
import { closeDatabase, db, schema } from '@/db';
import { ensureSuperadmin } from '@/lib/bootstrap';
import { SETTINGS_ID } from '@/lib/constants';
import { bookingCode, paymentNumber } from '@/lib/utils';
import { createId } from '@paralleldrive/cuid2';
import {
  addDays,
  dayKey,
  nepalInstant,
  POINTS_PER_DOLLAR,
  priceOrder,
  seatLabel,
  seatPriceCents,
  tierForRow
} from '@repo/shared';
import { hashPassword } from 'better-auth/crypto';
import { sql } from 'drizzle-orm';
import { CINEMAS, MOVIES, PROGRAMME, PROMOS, SNACKS } from './catalogue';
import { ADMINS, CUSTOMERS } from './people';

const PAST_DAYS = 14;
const COMING_DAYS = 7;
/** The account shown on the sign in page goes to the cinema this often, so its ticket list looks like a real one. */
const DEMO_CUSTOMER = 'aarav@nextgencinema.app';
const DEMO_VISIT_GAP_MS = 4 * 86_400_000;
const RULES = { feePercent: 8, taxPercent: 13 };

const host = new URL(env.DATABASE_URL).hostname;
const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(host);

/** The seed deletes everything first, so a database on the internet is only filled while it is still empty. */
const assertSafeToFill = async () => {
  if (isLocal) return;
  const [person] = await db.select({ id: schema.user.id }).from(schema.user).limit(1);
  const [film] = await db.select({ id: schema.movies.id }).from(schema.movies).limit(1);
  if (person || film) {
    throw new Error(`${host} already holds data, so the seed did not touch it`);
  }
};

/** Repeatable random numbers, so every seed gives the same sample data. */
let state = 20261224;
const random = () => {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
};
const pick = <T>(list: readonly T[]): T => {
  const item = list[Math.floor(random() * list.length)];
  if (item === undefined) throw new Error('Nothing to pick from');
  return item;
};
const required = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) throw new Error(`Missing ${what}`);
  return value;
};

const seed = async () => {
  await assertSafeToFill();
  await db.execute(
    sql`truncate table stripe_events, notifications, reviews, booking_snacks, booking_seats, payments, bookings, promos, snacks, showtimes, movies, screens, settings, session, account, verification, "user", cinemas cascade`
  );
  const today = dayKey(new Date());
  const now = Date.now();

  await db.insert(schema.settings).values({ id: SETTINGS_ID });
  await db.insert(schema.promos).values(PROMOS);

  const cinemaRows = await db
    .insert(schema.cinemas)
    .values(CINEMAS.map(({ screens: _screens, ...cinema }) => cinema))
    .returning();
  const cinemaId = (slug: string) =>
    required(
      cinemaRows.find((c) => c.slug === slug),
      slug
    ).id;
  const screenRows = await db
    .insert(schema.screens)
    .values(CINEMAS.flatMap((c) => c.screens.map((s) => ({ ...s, cinemaId: cinemaId(c.slug) }))))
    .returning();

  const movieRows = await db
    .insert(schema.movies)
    .values(
      MOVIES.map(({ releaseOffset, reviews: _reviews, ...movie }) => ({
        ...movie,
        releaseDate: addDays(today, releaseOffset)
      }))
    )
    .returning();
  const movie = (slug: string) =>
    required(
      movieRows.find((m) => m.slug === slug),
      slug
    );

  const snackRows = await db
    .insert(schema.snacks)
    .values(SNACKS.map((snack, position) => ({ ...snack, position })))
    .returning();

  const password = await hashPassword(env.SEED_PASSWORD ?? 'Cinema@2026');
  const people = [
    ...CUSTOMERS.map((p) => ({ ...p, role: 'user', cinemaId: null })),
    ...ADMINS.map(({ cinema, ...p }) => ({ ...p, role: 'admin', cinemaId: cinemaId(cinema) }))
  ].map((p) => ({ ...p, id: createId(), emailVerified: true }));
  await db.insert(schema.user).values(people);
  await db.insert(schema.account).values(
    people.map((p) => ({
      id: createId(),
      accountId: p.id,
      providerId: 'credential',
      userId: p.id,
      password
    }))
  );
  const customers = people.filter((p) => p.role === 'user');
  const customer = (email: string) =>
    required(
      customers.find((c) => c.email === email),
      email
    );

  await db.insert(schema.reviews).values(
    MOVIES.flatMap((m) =>
      m.reviews.map((r) => ({
        movieId: movie(m.slug).id,
        userId: customer(r.by).id,
        rating: r.rating,
        body: r.body,
        createdAt: new Date(now - r.daysAgo * 86_400_000).toISOString()
      }))
    )
  );

  const showtimeValues = Array.from({ length: PAST_DAYS + COMING_DAYS }, (_, i) =>
    addDays(today, i - PAST_DAYS)
  ).flatMap((day) =>
    PROGRAMME.flatMap(({ screen, shows }) => {
      const hall = required(
        screenRows.find((s) => s.name === screen),
        screen
      );
      return shows
        .filter((show) => movie(show.movie).releaseDate <= day)
        .map((show) => ({
          movieId: movie(show.movie).id,
          cinemaId: hall.cinemaId,
          screenId: hall.id,
          startsAt: nepalInstant(day, show.time).toISOString(),
          basePriceCents: show.price,
          format: hall.format
        }));
    })
  );
  const showtimeRows = await db.insert(schema.showtimes).values(showtimeValues).returning();

  const bookings: (typeof schema.bookings.$inferInsert)[] = [];
  const seats: (typeof schema.bookingSeats.$inferInsert)[] = [];
  const payments: (typeof schema.payments.$inferInsert)[] = [];
  const lines: (typeof schema.bookingSnacks.$inferInsert)[] = [];
  const points = new Map<string, number>();

  const demo = customer(DEMO_CUSTOMER);
  const others = customers.filter((c) => c !== demo);
  let lastDemoVisit = 0;

  for (const show of showtimeRows) {
    const hall = required(
      screenRows.find((s) => s.id === show.screenId),
      'screen'
    );
    const start = new Date(show.startsAt).getTime();
    const daysAway = (start - now) / 86_400_000;
    const evening = new Date(show.startsAt).getUTCHours() >= 12;
    const parties = Math.round(
      (daysAway < 1 ? 4 : daysAway < 3 ? 2 : 1) * (evening ? 1.6 : 0.8) * (0.6 + random())
    );
    const taken = new Set(hall.blockedSeats);
    for (let i = 0; i < parties; i += 1) {
      const size = pick([1, 2, 2, 2, 3, 4]);
      const row = Math.min(hall.rows - 1, 2 + Math.floor(random() * (hall.rows - 2)));
      const from = Math.floor(random() * (hall.cols - size + 1));
      const labels = Array.from({ length: size }, (_, n) => seatLabel(row, from + n));
      if (labels.some((label) => taken.has(label))) continue;
      const demoIsFree = Math.abs(start - lastDemoVisit) >= DEMO_VISIT_GAP_MS && random() < 0.2;
      const who = demoIsFree ? demo : pick(others);
      if (demoIsFree) lastDemoVisit = start;
      const cancelled = random() < 0.06;
      if (!cancelled) labels.forEach((label) => taken.add(label));

      const bookingId = createId();
      const paymentId = createId();
      const tier = tierForRow(row, hall);
      const price = seatPriceCents(show.basePriceCents, tier);
      const chosen = random() < 0.55 ? [pick(snackRows)] : [];
      const snackLines = chosen.map((snack) => {
        const size = pick(snack.sizes);
        return {
          snackId: snack.id,
          name: snack.name,
          size: size.label,
          flavour: pick(snack.flavours),
          qty: pick([1, 1, 2]),
          unitPriceCents: snack.basePriceCents + size.deltaCents
        };
      });
      const breakdown = priceOrder(
        price * size + snackLines.reduce((sum, s) => sum + s.qty * s.unitPriceCents, 0),
        RULES
      );
      const paidAt = new Date(
        Math.min(now - 600_000, start) - random() * 40 * 3_600_000
      ).toISOString();
      const fulfilment = random() < 0.5 ? ('seat' as const) : ('counter' as const);
      bookings.push({
        id: bookingId,
        code: bookingCode(),
        userId: who.id,
        showtimeId: show.id,
        cinemaId: show.cinemaId,
        status: cancelled ? 'cancelled' : 'confirmed',
        fulfilment,
        createdAt: paidAt,
        ...(cancelled
          ? {
              refundedCents: breakdown.totalCents,
              cancelledAt: paidAt,
              cancelReason: 'You cancelled in time for a full refund.'
            }
          : { checkedInAt: start < now ? new Date(start - 600_000).toISOString() : null })
      });
      seats.push(
        ...labels.map((seat) => ({
          bookingId,
          showtimeId: show.id,
          seat,
          tier,
          priceCents: price,
          released: cancelled
        }))
      );
      payments.push({
        id: paymentId,
        number: paymentNumber(),
        bookingId,
        userId: who.id,
        kind: 'tickets',
        provider: 'demo',
        status: cancelled ? 'refunded' : 'paid',
        fulfilment,
        ...breakdown,
        refundedCents: cancelled ? breakdown.totalCents : 0,
        paidAt,
        createdAt: paidAt
      });
      lines.push(...snackLines.map((s) => ({ ...s, bookingId, paymentId })));
      if (!cancelled) {
        points.set(
          who.id,
          (points.get(who.id) ?? 0) + Math.round((breakdown.totalCents / 100) * POINTS_PER_DOLLAR)
        );
      }
    }
  }
  await db.insert(schema.bookings).values(bookings);
  await db.insert(schema.bookingSeats).values(seats);
  await db.insert(schema.payments).values(payments);
  await db.insert(schema.bookingSnacks).values(lines);
  for (const [userId, loyaltyPoints] of points) {
    await db
      .update(schema.user)
      .set({ loyaltyPoints })
      .where(sql`${schema.user.id} = ${userId}`);
  }
  await ensureSuperadmin();
  console.log(
    `Seeded ${movieRows.length} films, ${showtimeRows.length} showtimes, ${bookings.length} bookings and ${people.length} accounts`
  );
};

try {
  await seed();
} finally {
  await closeDatabase();
}
