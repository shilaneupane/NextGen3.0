import { createId } from '@paralleldrive/cuid2';
import { SCREEN_FORMATS } from '@repo/shared';
import { index, integer, pgTable, text } from 'drizzle-orm/pg-core';
import { cinemas } from './cinemas.schema';

export const screens = pgTable(
  'screens',
  {
    id: text().primaryKey().$defaultFn(createId),
    cinemaId: text()
      .notNull()
      .references(() => cinemas.id, { onDelete: 'cascade' }),
    name: text().notNull(),
    format: text({ enum: SCREEN_FORMATS }).notNull(),
    rows: integer().notNull(),
    cols: integer().notNull(),
    premiumRows: integer().array().notNull(),
    reclinerRows: integer().array().notNull(),
    blockedSeats: text().array().notNull()
  },
  (t) => [index().on(t.cinemaId)]
);
