import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './snacks.handlers';
import { routes } from './snacks.routes';

const snacks = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.listSnacks, handlers.listSnacks)
  .openapi(routes.createSnack, handlers.createSnack)
  .openapi(routes.updateSnack, handlers.updateSnack)
  .openapi(routes.deleteSnack, handlers.deleteSnack);

export default snacks;
