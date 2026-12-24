import { db } from '@/db';
import { notifications } from '@/db/notifications.schema';
import { and, desc, eq, getTableColumns, isNull } from 'drizzle-orm';

const { userId: _userId, ...columns } = getTableColumns(notifications);

export const listForUser = (userId: string) =>
  db
    .select(columns)
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(50);

export const insert = (values: typeof notifications.$inferInsert) =>
  db.insert(notifications).values(values);

export const markAllRead = (userId: string) =>
  db
    .update(notifications)
    .set({ readAt: new Date().toISOString() })
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
