import { db } from '@/db';
import { session, user } from '@/db/auth.schema';
import { cinemas } from '@/db/cinemas.schema';
import { toRole } from '@/lib/utils';
import type { UserRole } from '@repo/shared';
import { and, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import type { ManagedUserSchema, UserSchema } from './users.types';

type UserRow = typeof user.$inferSelect;

export const toUserResponse = (row: UserRow): UserSchema => ({
  id: row.id,
  name: row.name,
  email: row.email,
  image: row.image,
  phone: row.phone,
  role: toRole(row.role),
  cinemaId: row.cinemaId,
  loyaltyPoints: row.loyaltyPoints,
  banned: row.banned,
  createdAt: row.createdAt.toISOString()
});

export const findById = async (id: string) => {
  const [row] = await db.select().from(user).where(eq(user.id, id)).limit(1);
  return row ?? null;
};

export const findByEmail = async (email: string) => {
  const [row] = await db.select().from(user).where(eq(user.email, email.toLowerCase())).limit(1);
  return row ?? null;
};

export const update = async (id: string, values: Partial<typeof user.$inferInsert>) => {
  const [row] = await db
    .update(user)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(user.id, id))
    .returning();
  return row ?? null;
};

export const endSessions = (userId: string) => db.delete(session).where(eq(session.userId, userId));

export const list = async ({
  q,
  role,
  limit,
  offset
}: {
  q?: string;
  role?: UserRole;
  limit: number;
  offset: number;
}): Promise<{ users: ManagedUserSchema[]; total: number }> => {
  const term = q ? `%${q.replace(/[%_\\]/g, '\\$&')}%` : null;
  const where = and(
    term ? or(ilike(user.name, term), ilike(user.email, term)) : undefined,
    role ? eq(user.role, role) : undefined
  );
  const [rows, [totals]] = await Promise.all([
    db
      .select({
        user,
        cinemaName: cinemas.name,
        bookingCount: sql<number>`(select count(*)::int from bookings b where b.user_id = ${user.id} and b.status in ('confirmed', 'cancelled'))`
      })
      .from(user)
      .leftJoin(cinemas, eq(cinemas.id, user.cinemaId))
      .where(where)
      .orderBy(desc(user.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(user).where(where)
  ]);
  return {
    users: rows.map((r) => ({
      ...toUserResponse(r.user),
      cinemaName: r.cinemaName,
      bookingCount: r.bookingCount
    })),
    total: totals?.total ?? 0
  };
};
