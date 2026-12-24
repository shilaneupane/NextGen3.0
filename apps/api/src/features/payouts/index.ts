import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './payouts.handlers';
import { routes } from './payouts.routes';

const payouts = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.getPayouts, handlers.getPayouts)
  .openapi(routes.connectStripe, handlers.connectStripe);

export default payouts;
