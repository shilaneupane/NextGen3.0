import {
  commonResponses,
  errorResponseSchema,
  idParamSchema,
  jsonBody,
  jsonContent,
  successResponseSchema
} from '@/lib/openapi-utils';
import { createRoute, z } from '@hono/zod-openapi';
import {
  bookingBodySchema,
  bookingEnvelopeSchema,
  bookingListSchema,
  checkInBodySchema,
  checkInResultSchema,
  heldBookingSchema,
  mailResultSchema,
  managedBookingsQuerySchema,
  managedBookingsSchema,
  quoteSchema,
  snackOrderBodySchema
} from './bookings.types';

const tags = ['Bookings'];
const responses = {
  ...commonResponses,
  409: jsonContent(errorResponseSchema, 'No longer available')
};

const quoteBooking = createRoute({
  method: 'post',
  path: '/quote',
  tags,
  request: jsonBody(bookingBodySchema),
  responses: { 200: jsonContent(quoteSchema), ...responses }
});

const createBooking = createRoute({
  method: 'post',
  path: '/',
  tags,
  request: jsonBody(bookingBodySchema),
  responses: { 201: jsonContent(heldBookingSchema), ...responses }
});

const listMine = createRoute({
  method: 'get',
  path: '/mine',
  tags,
  responses: { 200: jsonContent(bookingListSchema), ...responses }
});

const listManaged = createRoute({
  method: 'get',
  path: '/manage',
  tags,
  request: { query: managedBookingsQuerySchema },
  responses: { 200: jsonContent(managedBookingsSchema), ...responses }
});

const checkIn = createRoute({
  method: 'post',
  path: '/check-in',
  tags,
  request: jsonBody(checkInBodySchema),
  responses: { 200: jsonContent(checkInResultSchema), ...responses }
});

const getBooking = createRoute({
  method: 'get',
  path: '/{id}',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(bookingEnvelopeSchema), ...responses }
});

const releaseHold = createRoute({
  method: 'delete',
  path: '/{id}/hold',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(successResponseSchema), ...responses }
});

const orderSnacks = createRoute({
  method: 'post',
  path: '/{id}/snacks',
  tags,
  request: { params: idParamSchema, ...jsonBody(snackOrderBodySchema) },
  responses: { 201: jsonContent(heldBookingSchema), ...responses }
});

const cancelBooking = createRoute({
  method: 'post',
  path: '/{id}/cancel',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(bookingEnvelopeSchema), ...responses }
});

const emailTicket = createRoute({
  method: 'post',
  path: '/{id}/email',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(mailResultSchema), ...responses }
});

const downloadTicket = createRoute({
  method: 'get',
  path: '/{id}/ticket.pdf',
  tags,
  request: { params: idParamSchema },
  responses: {
    200: {
      content: { 'application/pdf': { schema: z.string().openapi({ format: 'binary' }) } },
      description: 'The ticket as a PDF'
    },
    ...responses
  }
});

const refundBooking = createRoute({
  method: 'post',
  path: '/{id}/refund',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(bookingEnvelopeSchema), ...responses }
});

export const routes = {
  quoteBooking,
  createBooking,
  listMine,
  listManaged,
  checkIn,
  getBooking,
  releaseHold,
  orderSnacks,
  cancelBooking,
  emailTicket,
  downloadTicket,
  refundBooking
};
export type Routes = typeof routes;
