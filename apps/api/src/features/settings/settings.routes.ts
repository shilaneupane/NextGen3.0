import { commonResponses, jsonBody, jsonContent } from '@/lib/openapi-utils';
import { createRoute, z } from '@hono/zod-openapi';
import { settingsBodySchema, settingsResponseSchema } from './settings.types';

const tags = ['Settings'];
const envelope = z.object({ settings: settingsResponseSchema });

const getSettings = createRoute({
  method: 'get',
  path: '/',
  tags,
  responses: { 200: jsonContent(envelope), ...commonResponses }
});

const updateSettings = createRoute({
  method: 'patch',
  path: '/',
  tags,
  request: jsonBody(settingsBodySchema),
  responses: { 200: jsonContent(envelope), ...commonResponses }
});

export const routes = { getSettings, updateSettings };
export type Routes = typeof routes;
