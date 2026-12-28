import { commonResponses, jsonBody, jsonContent } from '@/lib/openapi-utils';
import { createRoute, z } from '@hono/zod-openapi';
import {
  imageParamSchema,
  presignBodySchema,
  presignResponseSchema,
  uploadResultSchema
} from './uploads.types';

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

const getImage = createRoute({
  method: 'get',
  path: '/image/{name}',
  tags,
  request: { params: imageParamSchema },
  responses: {
    200: {
      content: { 'image/*': { schema: z.string().openapi({ format: 'binary' }) } },
      description: 'The picture'
    },
    ...commonResponses
  }
});

export const routes = { presign, uploadLocal, getImage };
export type Routes = typeof routes;
