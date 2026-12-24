import { createId } from '@paralleldrive/cuid2';
import { integer, pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { user } from './auth.schema';
import { movies } from './movies.schema';

export const reviews = pgTable(
  'reviews',
  {
    id: text().primaryKey().$defaultFn(createId),
    movieId: text()
      .notNull()
      .references(() => movies.id, { onDelete: 'cascade' }),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    rating: integer().notNull(),
    body: text().notNull(),
    createdAt: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow()
  },
  (t) => [uniqueIndex('reviews_one_per_person').on(t.movieId, t.userId)]
);
