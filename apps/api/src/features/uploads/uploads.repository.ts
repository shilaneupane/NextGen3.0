import { buildObjectKey, createUploadTarget, saveLocalFile } from '@/lib/storage';

export const newKey = buildObjectKey;
export const presignedTarget = createUploadTarget;
export const writeLocal = saveLocalFile;
