import { createId } from '@paralleldrive/cuid2';
import { boolean, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const promos = pgTable('promos', {
  id: text().primaryKey().$defaultFn(createId),
  code: text().notNull().unique(),
  label: text().notNull(),
  percentOff: integer().notNull(),
  active: boolean().notNull().default(true),
  maxRedemptions: integer(),
  redemptions: integer().notNull().default(0),
  expiresAt: timestamp({ withTimezone: true, mode: 'string' }),
  createdAt: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow()
});
