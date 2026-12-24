import { commonResponses, jsonBody, jsonContent } from '@/lib/openapi-utils';
import { createRoute } from '@hono/zod-openapi';
import { presignBodySchema, presignResponseSchema, uploadResultSchema } from './uploads.types';

const tags = ['Uploads'];

const presign = createRoute({
  method: 'post',
  path: '/presign',
  tags,
  request: jsonBody(presignBodySchema),
  responses: { 200: jsonContent(presignResponseSchema), ...commonResponses }
});

const uploadLocal = createRoute({
  method: 'post',
  path: '/local',
  tags,
  responses: { 200: jsonContent(uploadResultSchema), ...commonResponses }
});

export const routes = { presign, uploadLocal };
export type Routes = typeof routes;
