import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './checkout.handlers';
import { routes } from './checkout.routes';

const checkout = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.getPayment, handlers.getPayment)
  .openapi(routes.startPayment, handlers.startPayment)
  .openapi(routes.payDemo, handlers.payDemo)
  .openapi(routes.confirmPayment, handlers.confirmPayment)
  .openapi(routes.stripeWebhook, handlers.stripeWebhook);

export default checkout;
