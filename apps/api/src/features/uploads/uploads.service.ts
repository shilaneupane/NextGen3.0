import { env } from '@/config/env.config';
import { OLD_UPLOAD_DIR, UPLOADS_PATH } from '@/lib/constants';
import { MAX_UPLOAD_MB } from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import * as repository from './uploads.repository';
import type { PresignBodySchema, PresignResponseSchema } from './uploads.types';

const assertAcceptable = (contentType: string, size: number) => {
  if (!/^image\/(jpeg|png|webp|avif)$/.test(contentType)) {
    throw new HTTPException(400, { message: 'Use a JPG, PNG, WebP or AVIF image' });
  }
  // Vercel rejects request bodies over 4.5 MB. Direct uploads to R2 do not pass through the API.
  const maxMb =
    env.onVercel && !env.r2Enabled ? Math.min(4, MAX_UPLOAD_MB.image) : MAX_UPLOAD_MB.image;
  if (size > maxMb * 1024 * 1024) {
    throw new HTTPException(400, { message: `Images must be under ${maxMb} MB` });
  }
};

export const presign = async (input: PresignBodySchema): Promise<PresignResponseSchema> => {
  assertAcceptable(input.contentType, input.size);
  const key = repository.newKey('image', input.fileName);
  const target = await repository.presignedTarget(key, input.contentType);
  if (target) return { mode: 'r2', key, ...target };
  return { mode: 'local', key, uploadUrl: `${env.API_URL}/api/uploads/local`, fileUrl: null };
};

export const getImage = async (name: string) => {
  const image = await repository.findByName(name);
  if (!image) throw new HTTPException(404, { message: 'Picture not found' });
  return image;
};

export const storeLocal = async (key: string, file: File) => {
  assertAcceptable(file.type, file.size);
  const data = Buffer.from(await file.arrayBuffer());
  const blobUrl = await repository.writeBlob(key, data, file.type);
  if (blobUrl) return blobUrl;
  const name = path.basename(key);
  await repository.insert({ name, contentType: file.type, data });
  return `${env.API_URL}${UPLOADS_PATH}${name}`;
};

const TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif'
};

/**
 * Pictures used to be saved on the computer that uploaded them, where no other site could reach
 * them. The ones still in use move to the database. Returns how many moved.
 */
export const moveOldUploads = async () => {
  const names = await readdir(OLD_UPLOAD_DIR).catch(() => []);
  let moved = 0;
  for (const name of names) {
    const contentType = TYPES[path.extname(name)];
    if (!contentType || !(await repository.hasOldLink(name))) continue;
    const data = await readFile(path.join(OLD_UPLOAD_DIR, name));
    await repository.moveToDatabase({ name, contentType, data });
    moved += 1;
  }
  return moved;
};
