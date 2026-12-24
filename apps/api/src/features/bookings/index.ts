import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './bookings.handlers';
import { routes } from './bookings.routes';

const bookings = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.quoteBooking, handlers.quoteBooking)
  .openapi(routes.createBooking, handlers.createBooking)
  .openapi(routes.listMine, handlers.listMine)
  .openapi(routes.listManaged, handlers.listManaged)
  .openapi(routes.checkIn, handlers.checkIn)
  .openapi(routes.getBooking, handlers.getBooking)
  .openapi(routes.releaseHold, handlers.releaseHold)
  .openapi(routes.orderSnacks, handlers.orderSnacks)
  .openapi(routes.cancelBooking, handlers.cancelBooking)
  .openapi(routes.emailTicket, handlers.emailTicket)
  .openapi(routes.downloadTicket, handlers.downloadTicket)
  .openapi(routes.refundBooking, handlers.refundBooking);

export default bookings;
