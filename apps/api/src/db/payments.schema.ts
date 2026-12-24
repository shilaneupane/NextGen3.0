import { createId } from '@paralleldrive/cuid2';
import { FULFILMENTS, PAYMENT_KINDS, PAYMENT_PROVIDERS, PAYMENT_STATUSES } from '@repo/shared';
import { index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { user } from './auth.schema';
import { bookings } from './bookings.schema';
import { promos } from './promos.schema';

export const payments = pgTable(
  'payments',
  {
    id: text().primaryKey().$defaultFn(createId),
    number: text().notNull().unique(),
    bookingId: text()
      .notNull()
      .references(() => bookings.id, { onDelete: 'cascade' }),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: text({ enum: PAYMENT_KINDS }).notNull(),
    provider: text({ enum: PAYMENT_PROVIDERS }).notNull(),
    status: text({ enum: PAYMENT_STATUSES }).notNull().default('pending'),
    /** Applied to the booking once a snack order is paid. */
    fulfilment: text({ enum: FULFILMENTS }).notNull(),
    subtotalCents: integer().notNull(),
    discountCents: integer().notNull().default(0),
    feeCents: integer().notNull().default(0),
    taxCents: integer().notNull().default(0),
    totalCents: integer().notNull(),
    refundedCents: integer().notNull().default(0),
    promoId: text().references(() => promos.id, { onDelete: 'set null' }),
    promoCode: text(),
    stripeSessionId: text().unique(),
    stripePaymentIntentId: text(),
    /** The cinema's Stripe account that was charged. */
    stripeAccountId: text(),
    disputeStatus: text(),
    paidAt: timestamp({ withTimezone: true, mode: 'string' }),
    createdAt: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow()
  },
  (t) => [
    index().on(t.bookingId),
    index().on(t.stripePaymentIntentId),
    index().on(t.userId),
    index().on(t.status, t.paidAt)
  ]
);
