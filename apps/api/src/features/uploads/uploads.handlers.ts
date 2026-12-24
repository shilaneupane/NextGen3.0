import type { AppRouteHandler } from '@/lib/types';
import { requireRole } from '@/lib/utils';
import { HTTPException } from 'hono/http-exception';
import type { Routes } from './uploads.routes';
import * as service from './uploads.service';
import { localUploadFormSchema } from './uploads.types';

const presign: AppRouteHandler<Routes['presign']> = async (c) => {
  requireRole(c.var.user, 'admin');
  return c.json(await service.presign(c.req.valid('json')), 200);
};

const uploadLocal: AppRouteHandler<Routes['uploadLocal']> = async (c) => {
  requireRole(c.var.user, 'admin');
  const parsed = localUploadFormSchema.safeParse(await c.req.parseBody());
  if (!parsed.success) throw new HTTPException(400, { message: 'Attach a file to upload' });
  const fileUrl = await service.storeLocal(parsed.data.key, parsed.data.file);
  return c.json({ fileUrl }, 200);
};

export const handlers = { presign, uploadLocal };
