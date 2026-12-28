import { env } from '@/config/env.config';
import { PRESIGN_EXPIRY_SECONDS } from '@/lib/constants';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createId } from '@paralleldrive/cuid2';
import { put } from '@vercel/blob';
import path from 'node:path';

const s3 =
  env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY
    ? new S3Client({
        region: 'auto',
        endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: env.R2_ACCESS_KEY_ID,
          secretAccessKey: env.R2_SECRET_ACCESS_KEY
        }
      })
    : null;

const extensionFor = (fileName: string) => {
  const ext = path
    .extname(fileName)
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '');
  return ext.length > 1 && ext.length <= 6 ? ext : '';
};

export const buildObjectKey = (folder: string, fileName: string) =>
  `${folder}/${createId()}${extensionFor(fileName)}`;

export const createUploadTarget = async (key: string, contentType: string) => {
  if (!s3 || !env.R2_BUCKET || !env.R2_PUBLIC_URL) return null;
  const uploadUrl = await getSignedUrl(
    s3,
    new PutObjectCommand({ Bucket: env.R2_BUCKET, Key: key, ContentType: contentType }),
    { expiresIn: PRESIGN_EXPIRY_SECONDS }
  );
  return { uploadUrl, fileUrl: `${env.R2_PUBLIC_URL}/${key}` };
};

/** Vercel Blob when it is connected. Otherwise the database keeps the picture. */
export const saveToBlob = async (key: string, data: Buffer, contentType: string) => {
  if (!env.BLOB_READ_WRITE_TOKEN) return null;
  const blob = await put(key, data, {
    access: 'public',
    contentType,
    token: env.BLOB_READ_WRITE_TOKEN
  });
  return blob.url;
};
