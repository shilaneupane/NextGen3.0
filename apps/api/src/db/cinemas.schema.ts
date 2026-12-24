import { createId } from '@paralleldrive/cuid2';
import { boolean, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const cinemas = pgTable('cinemas', {
  id: text().primaryKey().$defaultFn(createId),
  slug: text().notNull().unique(),
  name: text().notNull(),
  city: text().notNull(),
  address: text().notNull(),
  amenities: text().array().notNull(),
  imageUrl: text().notNull().default(''),
  active: boolean().notNull().default(true),
  /** Set by the server only. The cinema is paid through this Stripe account. */
  stripeAccountId: text(),
  stripeCardPayments: text(),
  stripeRequirements: text().array().notNull().default([]),
  createdAt: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow()
});
