import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './users.handlers';
import { routes } from './users.routes';

const users = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.getMe, handlers.getMe)
  .openapi(routes.updateMe, handlers.updateMe)
  .openapi(routes.listUsers, handlers.listUsers)
  .openapi(routes.createAdmin, handlers.createAdmin)
  .openapi(routes.updateAccess, handlers.updateAccess)
  .openapi(routes.updateBan, handlers.updateBan);

export default users;
