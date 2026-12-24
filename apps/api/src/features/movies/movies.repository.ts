import { db } from '@/db';
import { movies } from '@/db/movies.schema';
import { reviews } from '@/db/reviews.schema';
import { showtimes } from '@/db/showtimes.schema';
import { desc, eq, getTableColumns, ne, sql } from 'drizzle-orm';

const { createdAt: _createdAt, ...columns } = getTableColumns(movies);

const withRating = {
  ...columns,
  rating: sql<number | null>`round(avg(${reviews.rating}), 1)::float`,
  reviewCount: sql<number>`count(${reviews.id})::int`
};

const base = () =>
  db
    .select(withRating)
    .from(movies)
    .leftJoin(reviews, eq(reviews.movieId, movies.id))
    .groupBy(movies.id);

export const list = ({ includeArchived }: { includeArchived: boolean }) =>
  base()
    .where(includeArchived ? undefined : ne(movies.status, 'archived'))
    .orderBy(desc(movies.featured), desc(movies.releaseDate), movies.title);

export const findBySlug = async (slug: string) => {
  const [row] = await base().where(eq(movies.slug, slug)).limit(1);
  return row ?? null;
};

export const findById = async (id: string) => {
  const [row] = await base().where(eq(movies.id, id)).limit(1);
  return row ?? null;
};

export const insert = async (values: typeof movies.$inferInsert) => {
  const [row] = await db.insert(movies).values(values).returning({ id: movies.id });
  return row?.id ?? null;
};

export const update = async (id: string, values: Partial<typeof movies.$inferInsert>) => {
  const [row] = await db
    .update(movies)
    .set(values)
    .where(eq(movies.id, id))
    .returning({ id: movies.id });
  return row?.id ?? null;
};

/** Only one film is featured at a time. */
export const clearFeatured = (exceptId: string) =>
  db.update(movies).set({ featured: false }).where(ne(movies.id, exceptId));

export const showtimeCount = (id: string) => db.$count(showtimes, eq(showtimes.movieId, id));

export const remove = (id: string) => db.delete(movies).where(eq(movies.id, id));
