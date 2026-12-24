import { createId } from '@paralleldrive/cuid2';
import { BOOKING_STATUSES, FULFILMENTS } from '@repo/shared';
import { index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { user } from './auth.schema';
import { cinemas } from './cinemas.schema';
import { showtimes } from './showtimes.schema';

export const bookings = pgTable(
  'bookings',
  {
    id: text().primaryKey().$defaultFn(createId),
    code: text().notNull().unique(),
    /** The secret inside the QR code. The short code alone never opens the door. */
    ticketToken: text().notNull().unique().$defaultFn(createId),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    showtimeId: text()
      .notNull()
      .references(() => showtimes.id, { onDelete: 'restrict' }),
    cinemaId: text()
      .notNull()
      .references(() => cinemas.id, { onDelete: 'restrict' }),
    status: text({ enum: BOOKING_STATUSES }).notNull().default('pending'),
    fulfilment: text({ enum: FULFILMENTS }).notNull().default('counter'),
    holdExpiresAt: timestamp({ withTimezone: true, mode: 'string' }),
    refundedCents: integer().notNull().default(0),
    cancelReason: text(),
    cancelledAt: timestamp({ withTimezone: true, mode: 'string' }),
    checkedInAt: timestamp({ withTimezone: true, mode: 'string' }),
    createdAt: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow()
  },
  (t) => [index().on(t.userId), index().on(t.showtimeId), index().on(t.cinemaId, t.createdAt)]
);
