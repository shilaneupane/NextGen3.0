import { createId } from '@paralleldrive/cuid2';
import { MOVIE_STATUSES, SCREEN_FORMATS, TITLE_LAYOUTS } from '@repo/shared';
import { boolean, date, index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { imageUrl } from './image-url';

export const movies = pgTable(
  'movies',
  {
    id: text().primaryKey().$defaultFn(createId),
    slug: text().notNull().unique(),
    title: text().notNull(),
    tagline: text().notNull().default(''),
    synopsis: text().notNull(),
    genres: text().array().notNull(),
    language: text().notNull(),
    durationMinutes: integer().notNull(),
    certificate: text().notNull(),
    status: text({ enum: MOVIE_STATUSES }).notNull(),
    releaseDate: date({ mode: 'string' }).notNull(),
    director: text().notNull().default(''),
    castNames: text().array().notNull(),
    formats: text({ enum: SCREEN_FORMATS }).array().notNull(),
    posterUrl: imageUrl().notNull().default(''),
    stillUrl: imageUrl().notNull().default(''),
    trailerUrl: text().notNull().default(''),
    accent: text().notNull(),
    titleLayout: text({ enum: TITLE_LAYOUTS }).notNull().default('bottom'),
    featured: boolean().notNull().default(false),
    createdAt: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow()
  },
  (t) => [index().on(t.status)]
);
