import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './notifications.handlers';
import { routes } from './notifications.routes';

const notifications = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.listNotifications, handlers.listNotifications)
  .openapi(routes.markRead, handlers.markRead);

export default notifications;
