import { createId } from '@paralleldrive/cuid2';
import { SEAT_TIERS } from '@repo/shared';
import { sql } from 'drizzle-orm';
import { boolean, index, integer, pgTable, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { bookings } from './bookings.schema';
import { showtimes } from './showtimes.schema';

export const bookingSeats = pgTable(
  'booking_seats',
  {
    id: text().primaryKey().$defaultFn(createId),
    bookingId: text()
      .notNull()
      .references(() => bookings.id, { onDelete: 'cascade' }),
    showtimeId: text()
      .notNull()
      .references(() => showtimes.id, { onDelete: 'restrict' }),
    seat: text().notNull(),
    tier: text({ enum: SEAT_TIERS }).notNull(),
    priceCents: integer().notNull(),
    released: boolean().notNull().default(false)
  },
  (t) => [
    index().on(t.bookingId),
    uniqueIndex('booking_seats_one_holder')
      .on(t.showtimeId, t.seat)
      .where(sql`released = false`)
  ]
);
