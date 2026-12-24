import { commonResponses, jsonContent } from '@/lib/openapi-utils';
import { createRoute } from '@hono/zod-openapi';
import { reportQuerySchema, reportSchema } from './reports.types';

const getReport = createRoute({
  method: 'get',
  path: '/',
  tags: ['Reports'],
  request: { query: reportQuerySchema },
  responses: { 200: jsonContent(reportSchema), ...commonResponses }
});

export const routes = { getReport };
export type Routes = typeof routes;
