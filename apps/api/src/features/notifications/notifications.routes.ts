import { commonResponses, jsonContent } from '@/lib/openapi-utils';
import { createRoute } from '@hono/zod-openapi';
import { notificationListSchema } from './notifications.types';

const tags = ['Notifications'];

const listNotifications = createRoute({
  method: 'get',
  path: '/',
  tags,
  responses: { 200: jsonContent(notificationListSchema), ...commonResponses }
});

const markRead = createRoute({
  method: 'post',
  path: '/read',
  tags,
  responses: { 200: jsonContent(notificationListSchema), ...commonResponses }
});

export const routes = { listNotifications, markRead };
export type Routes = typeof routes;
