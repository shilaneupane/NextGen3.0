import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './promos.handlers';
import { routes } from './promos.routes';

const promos = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.listPromos, handlers.listPromos)
  .openapi(routes.createPromo, handlers.createPromo)
  .openapi(routes.togglePromo, handlers.togglePromo)
  .openapi(routes.deletePromo, handlers.deletePromo);

export default promos;
