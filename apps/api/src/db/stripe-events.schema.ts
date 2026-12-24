import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';

/** Events that were already handled, because Stripe may send the same one again. */
export const stripeEvents = pgTable('stripe_events', {
  id: text().primaryKey(),
  type: text().notNull(),
  createdAt: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow()
});
