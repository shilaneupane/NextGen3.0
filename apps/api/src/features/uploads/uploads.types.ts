import { z } from '@hono/zod-openapi';

export const presignBodySchema = z.object({
  fileName: z.string().min(1).max(200),
  contentType: z.string().min(3).max(100),
  size: z.number().int().min(1)
});
export type PresignBodySchema = z.infer<typeof presignBodySchema>;

export const presignResponseSchema = z.object({
  mode: z.enum(['r2', 'local']),
  key: z.string(),
  uploadUrl: z.string(),
  fileUrl: z.string().nullable()
});
export type PresignResponseSchema = z.infer<typeof presignResponseSchema>;

export const localUploadFormSchema = z.object({
  key: z.string().regex(/^image\/[a-z0-9]+(\.[a-z0-9]{1,5})?$/),
  file: z.instanceof(File)
});

export const imageParamSchema = z.object({
  name: z.string().regex(/^[a-z0-9]+(\.[a-z0-9]{1,5})?$/)
});

export const uploadResultSchema = z.object({ fileUrl: z.string() });
