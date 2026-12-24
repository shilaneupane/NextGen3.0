import { db } from '@/db';
import { user } from '@/db/auth.schema';
import { reviews } from '@/db/reviews.schema';
import { desc, eq } from 'drizzle-orm';

const base = () =>
  db
    .select({
      id: reviews.id,
      userId: reviews.userId,
      userName: user.name,
      rating: reviews.rating,
      body: reviews.body,
      createdAt: reviews.createdAt
    })
    .from(reviews)
    .innerJoin(user, eq(user.id, reviews.userId))
    .$dynamic();

export const listForMovie = (movieId: string) =>
  base().where(eq(reviews.movieId, movieId)).orderBy(desc(reviews.createdAt)).limit(50);

export const findById = async (id: string) => {
  const [row] = await base().where(eq(reviews.id, id)).limit(1);
  return row ?? null;
};

export const upsert = async (values: typeof reviews.$inferInsert) => {
  const [row] = await db
    .insert(reviews)
    .values(values)
    .onConflictDoUpdate({
      target: [reviews.movieId, reviews.userId],
      set: { rating: values.rating, body: values.body, createdAt: new Date().toISOString() }
    })
    .returning({ id: reviews.id });
  return row?.id ?? null;
};

export const remove = (id: string) => db.delete(reviews).where(eq(reviews.id, id));
