import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './reviews.handlers';
import { routes } from './reviews.routes';

const reviews = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.listReviews, handlers.listReviews)
  .openapi(routes.saveReview, handlers.saveReview)
  .openapi(routes.deleteReview, handlers.deleteReview);

export default reviews;
