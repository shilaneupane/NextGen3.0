import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './platform.handlers';
import { routes } from './platform.routes';

const platform = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.getConfig, handlers.getConfig)
  .openapi(routes.getHome, handlers.getHome);

export default platform;
