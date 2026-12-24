import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './settings.handlers';
import { routes } from './settings.routes';

const settings = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.getSettings, handlers.getSettings)
  .openapi(routes.updateSettings, handlers.updateSettings);

export default settings;
