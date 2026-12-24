import { commonResponses, errorResponseSchema, jsonBody, jsonContent } from '@/lib/openapi-utils';
import { createRoute } from '@hono/zod-openapi';
import { connectSchema, payoutsQuerySchema, payoutsSchema } from './payouts.types';

const tags = ['Payouts'];
const responses = {
  ...commonResponses,
  502: jsonContent(errorResponseSchema, 'Stripe refused the request'),
  503: jsonContent(errorResponseSchema, 'Stripe is not available')
};

const getPayouts = createRoute({
  method: 'get',
  path: '/',
  tags,
  request: { query: payoutsQuerySchema },
  responses: { 200: jsonContent(payoutsSchema), ...responses }
});

const connectStripe = createRoute({
  method: 'post',
  path: '/connect',
  tags,
  request: { ...jsonBody(payoutsQuerySchema) },
  responses: { 200: jsonContent(connectSchema), ...responses }
});

export const routes = { getPayouts, connectStripe };
export type Routes = typeof routes;
