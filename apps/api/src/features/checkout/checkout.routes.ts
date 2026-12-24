import {
  commonResponses,
  errorResponseSchema,
  idParamSchema,
  jsonBody,
  jsonContent
} from '@/lib/openapi-utils';
import { createRoute } from '@hono/zod-openapi';
import {
  demoPaymentBodySchema,
  paymentEnvelopeSchema,
  paymentStartSchema,
  webhookAckSchema
} from './checkout.types';

const tags = ['Checkout'];
const responses = {
  ...commonResponses,
  409: jsonContent(errorResponseSchema, 'No longer payable')
};

const getPayment = createRoute({
  method: 'get',
  path: '/{id}',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(paymentEnvelopeSchema), ...responses }
});

const startPayment = createRoute({
  method: 'post',
  path: '/{id}/start',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(paymentStartSchema), ...responses }
});

const payDemo = createRoute({
  method: 'post',
  path: '/{id}/demo',
  tags,
  request: { params: idParamSchema, ...jsonBody(demoPaymentBodySchema) },
  responses: { 200: jsonContent(paymentEnvelopeSchema), ...responses }
});

const confirmPayment = createRoute({
  method: 'post',
  path: '/{id}/confirm',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(paymentEnvelopeSchema), ...responses }
});

const stripeWebhook = createRoute({
  method: 'post',
  path: '/webhook',
  tags,
  responses: { 200: jsonContent(webhookAckSchema), ...responses }
});

export const routes = { getPayment, startPayment, payDemo, confirmPayment, stripeWebhook };
export type Routes = typeof routes;
