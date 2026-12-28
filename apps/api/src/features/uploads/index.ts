import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './uploads.handlers';
import { routes } from './uploads.routes';

const uploads = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.presign, handlers.presign)
  .openapi(routes.uploadLocal, handlers.uploadLocal)
  .openapi(routes.getImage, handlers.getImage);

export default uploads;
