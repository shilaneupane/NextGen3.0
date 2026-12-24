import { commonResponses, jsonContent } from '@/lib/openapi-utils';
import { createRoute } from '@hono/zod-openapi';
import { homeSchema, platformConfigSchema } from './platform.types';

const tags = ['Platform'];

const getConfig = createRoute({
  method: 'get',
  path: '/config',
  tags,
  responses: { 200: jsonContent(platformConfigSchema), ...commonResponses }
});

const getHome = createRoute({
  method: 'get',
  path: '/home',
  tags,
  responses: { 200: jsonContent(homeSchema), ...commonResponses }
});

export const routes = { getConfig, getHome };
export type Routes = typeof routes;
