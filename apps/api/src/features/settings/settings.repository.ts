import { db } from '@/db';
import { settings } from '@/db/settings.schema';
import { SETTINGS_ID } from '@/lib/constants';
import { eq } from 'drizzle-orm';

export const find = async () => {
  const [row] = await db.select().from(settings).where(eq(settings.id, SETTINGS_ID)).limit(1);
  return row ?? null;
};

export const save = async (values: Omit<typeof settings.$inferInsert, 'id'>) => {
  const [row] = await db
    .insert(settings)
    .values({ id: SETTINGS_ID, ...values })
    .onConflictDoUpdate({ target: settings.id, set: { id: SETTINGS_ID, ...values } })
    .returning();
  return row ?? null;
};
