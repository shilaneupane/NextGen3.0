import { createId } from '@paralleldrive/cuid2';
import { SCREEN_FORMATS } from '@repo/shared';
import { boolean, index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { cinemas } from './cinemas.schema';
import { movies } from './movies.schema';
import { screens } from './screens.schema';

export const showtimes = pgTable(
  'showtimes',
  {
    id: text().primaryKey().$defaultFn(createId),
    movieId: text()
      .notNull()
      .references(() => movies.id, { onDelete: 'restrict' }),
    cinemaId: text()
      .notNull()
      .references(() => cinemas.id, { onDelete: 'restrict' }),
    screenId: text()
      .notNull()
      .references(() => screens.id, { onDelete: 'restrict' }),
    startsAt: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
    basePriceCents: integer().notNull(),
    format: text({ enum: SCREEN_FORMATS }).notNull(),
    cancelled: boolean().notNull().default(false)
  },
  (t) => [
    index().on(t.movieId, t.startsAt),
    index().on(t.cinemaId, t.startsAt),
    index().on(t.screenId)
  ]
);
