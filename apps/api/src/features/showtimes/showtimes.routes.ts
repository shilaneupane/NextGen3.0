import {
  commonResponses,
  idParamSchema,
  jsonBody,
  jsonContent,
  successResponseSchema
} from '@/lib/openapi-utils';
import { createRoute } from '@hono/zod-openapi';
import {
  seatMapSchema,
  showtimeBodySchema,
  showtimeEnvelopeSchema,
  showtimeListSchema,
  showtimePriceBodySchema,
  showtimeQuerySchema
} from './showtimes.types';

const tags = ['Showtimes'];

const listShowtimes = createRoute({
  method: 'get',
  path: '/',
  tags,
  request: { query: showtimeQuerySchema },
  responses: { 200: jsonContent(showtimeListSchema), ...commonResponses }
});

const listManagedShowtimes = createRoute({
  method: 'get',
  path: '/manage',
  tags,
  request: { query: showtimeQuerySchema.omit({ movieId: true }) },
  responses: { 200: jsonContent(showtimeListSchema), ...commonResponses }
});

const getSeatMap = createRoute({
  method: 'get',
  path: '/{id}/seats',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(seatMapSchema), ...commonResponses }
});

const createShowtime = createRoute({
  method: 'post',
  path: '/',
  tags,
  request: jsonBody(showtimeBodySchema),
  responses: { 201: jsonContent(showtimeEnvelopeSchema), ...commonResponses }
});

const updatePrice = createRoute({
  method: 'patch',
  path: '/{id}',
  tags,
  request: { params: idParamSchema, ...jsonBody(showtimePriceBodySchema) },
  responses: { 200: jsonContent(showtimeEnvelopeSchema), ...commonResponses }
});

const cancelShowtime = createRoute({
  method: 'delete',
  path: '/{id}',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(successResponseSchema), ...commonResponses }
});

export const routes = {
  listShowtimes,
  listManagedShowtimes,
  getSeatMap,
  createShowtime,
  updatePrice,
  cancelShowtime
};
export type Routes = typeof routes;
