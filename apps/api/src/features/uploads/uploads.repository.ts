import { db } from '@/db';
import { cinemas } from '@/db/cinemas.schema';
import { movies } from '@/db/movies.schema';
import { snacks } from '@/db/snacks.schema';
import { uploads } from '@/db/uploads.schema';
import { OLD_UPLOAD_DIR, UPLOADS_PATH } from '@/lib/constants';
import { buildObjectKey, createUploadTarget, saveToBlob } from '@/lib/storage';
import { eq, sql } from 'drizzle-orm';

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

const pictures = [
  { table: movies, field: 'posterUrl', column: movies.posterUrl },
  { table: movies, field: 'stillUrl', column: movies.stillUrl },
  { table: cinemas, field: 'imageUrl', column: cinemas.imageUrl },
  { table: snacks, field: 'imageUrl', column: snacks.imageUrl }
] as const;

const usesOldLink = (column: (typeof pictures)[number]['column'], name: string) =>
  sql`${column} like ${`http%/${OLD_UPLOAD_DIR}/${name}`}`;

export const hasOldLink = async (name: string) => {
  const counts = await Promise.all(
    pictures.map(({ table, column }) => db.$count(table, usesOldLink(column, name)))
  );
  return counts.some((count) => count > 0);
};

/** Saves the picture and points everything that used its old link to the new one. */
export const moveToDatabase = (values: typeof uploads.$inferInsert) =>
  db.transaction(async (tx) => {
    await tx.insert(uploads).values(values).onConflictDoNothing();
    for (const { table, field, column } of pictures) {
      await tx
        .update(table)
        .set({ [field]: `${UPLOADS_PATH}${values.name}` })
        .where(usesOldLink(column, values.name));
    }
  });
