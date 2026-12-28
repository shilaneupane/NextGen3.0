import { db } from '@/db';
import { uploads } from '@/db/uploads.schema';
import { buildObjectKey, createUploadTarget, saveToBlob } from '@/lib/storage';
import { eq } from 'drizzle-orm';

export const newKey = buildObjectKey;
export const presignedTarget = createUploadTarget;
export const writeBlob = saveToBlob;

export const insert = (values: typeof uploads.$inferInsert) => db.insert(uploads).values(values);

export const findByName = async (name: string) => {
  const [row] = await db
    .select({ contentType: uploads.contentType, data: uploads.data })
    .from(uploads)
    .where(eq(uploads.name, name))
    .limit(1);
  return row ?? null;
};
