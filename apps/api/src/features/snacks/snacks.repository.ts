import { db } from '@/db';
import { bookingSnacks } from '@/db/booking-snacks.schema';
import { payments } from '@/db/payments.schema';
import { snacks } from '@/db/snacks.schema';
import { and, asc, desc, eq, getTableColumns, gt, inArray, sql, sum } from 'drizzle-orm';

const { position: _position, ...columns } = getTableColumns(snacks);

export const list = () =>
  db.select(columns).from(snacks).orderBy(asc(snacks.position), asc(snacks.name));

/** Ids of the snacks people paid for most, best seller first. */
export const bestSellers = async (days: number, limit: number) => {
  const rows = await db
    .select({ id: snacks.id })
    .from(bookingSnacks)
    .innerJoin(payments, eq(payments.id, bookingSnacks.paymentId))
    .innerJoin(snacks, eq(snacks.id, bookingSnacks.snackId))
    .where(
      and(
        eq(payments.status, 'paid'),
        eq(snacks.available, true),
        gt(payments.paidAt, sql`now() - make_interval(days => ${days})`)
      )
    )
    .groupBy(snacks.id)
    .orderBy(desc(sum(bookingSnacks.qty)), asc(snacks.position))
    .limit(limit);
  return rows.map((row) => row.id);
};

export const findMany = (ids: string[]) =>
  ids.length ? db.select(columns).from(snacks).where(inArray(snacks.id, ids)) : Promise.resolve([]);

export const insert = async (values: typeof snacks.$inferInsert) => {
  const [row] = await db.insert(snacks).values(values).returning(columns);
  return row ?? null;
};

export const update = async (id: string, values: Partial<typeof snacks.$inferInsert>) => {
  const [row] = await db.update(snacks).set(values).where(eq(snacks.id, id)).returning(columns);
  return row ?? null;
};

export const remove = async (id: string) => {
  const [row] = await db.delete(snacks).where(eq(snacks.id, id)).returning({ id: snacks.id });
  return row ?? null;
};
