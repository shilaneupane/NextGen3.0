import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './cinemas.handlers';
import { routes } from './cinemas.routes';

const cinemas = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.listCinemas, handlers.listCinemas)
  .openapi(routes.listManagedCinemas, handlers.listManagedCinemas)
  .openapi(routes.getCinema, handlers.getCinema)
  .openapi(routes.createCinema, handlers.createCinema)
  .openapi(routes.updateCinema, handlers.updateCinema)
  .openapi(routes.createScreen, handlers.createScreen)
  .openapi(routes.updateScreen, handlers.updateScreen)
  .openapi(routes.deleteScreen, handlers.deleteScreen);

export default cinemas;
