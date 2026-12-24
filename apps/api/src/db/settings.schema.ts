import { boolean, integer, pgTable, text } from 'drizzle-orm/pg-core';

export const settings = pgTable('settings', {
  id: text().primaryKey(),
  feePercent: integer().notNull().default(8),
  taxPercent: integer().notNull().default(13),
  freeCancelHours: integer().notNull().default(4),
  partialCancelHours: integer().notNull().default(1),
  partialRefundPercent: integer().notNull().default(50),
  bookingsPaused: boolean().notNull().default(false)
});
