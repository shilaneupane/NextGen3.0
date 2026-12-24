import { db, type Transaction } from '@/db';
import { promos } from '@/db/promos.schema';
import { desc, eq, sql } from 'drizzle-orm';

export const list = () => db.select().from(promos).orderBy(desc(promos.createdAt));

export const findByCode = async (code: string) => {
  const [row] = await db.select().from(promos).where(eq(promos.code, code)).limit(1);
  return row ?? null;
};

export const insert = async (values: typeof promos.$inferInsert) => {
  const [row] = await db.insert(promos).values(values).onConflictDoNothing().returning();
  return row ?? null;
};

export const setActive = async (id: string, active: boolean) => {
  const [row] = await db.update(promos).set({ active }).where(eq(promos.id, id)).returning();
  return row ?? null;
};

export const countRedemption = (tx: Transaction, id: string) =>
  tx
    .update(promos)
    .set({ redemptions: sql`${promos.redemptions} + 1` })
    .where(eq(promos.id, id));

export const remove = async (id: string) => {
  const [row] = await db.delete(promos).where(eq(promos.id, id)).returning({ id: promos.id });
  return row ?? null;
};
