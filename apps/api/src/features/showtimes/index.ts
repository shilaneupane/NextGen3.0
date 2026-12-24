import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './showtimes.handlers';
import { routes } from './showtimes.routes';

const showtimes = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.listShowtimes, handlers.listShowtimes)
  .openapi(routes.listManagedShowtimes, handlers.listManagedShowtimes)
  .openapi(routes.getSeatMap, handlers.getSeatMap)
  .openapi(routes.createShowtime, handlers.createShowtime)
  .openapi(routes.updatePrice, handlers.updatePrice)
  .openapi(routes.cancelShowtime, handlers.cancelShowtime);

export default showtimes;
