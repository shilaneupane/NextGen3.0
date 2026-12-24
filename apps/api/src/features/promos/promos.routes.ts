import {
  commonResponses,
  idParamSchema,
  jsonBody,
  jsonContent,
  successResponseSchema
} from '@/lib/openapi-utils';
import { createRoute } from '@hono/zod-openapi';
import {
  promoBodySchema,
  promoEnvelopeSchema,
  promoListSchema,
  promoToggleBodySchema
} from './promos.types';

const tags = ['Promo codes'];

const listPromos = createRoute({
  method: 'get',
  path: '/',
  tags,
  responses: { 200: jsonContent(promoListSchema), ...commonResponses }
});

const createPromo = createRoute({
  method: 'post',
  path: '/',
  tags,
  request: jsonBody(promoBodySchema),
  responses: { 201: jsonContent(promoEnvelopeSchema), ...commonResponses }
});

const togglePromo = createRoute({
  method: 'patch',
  path: '/{id}',
  tags,
  request: { params: idParamSchema, ...jsonBody(promoToggleBodySchema) },
  responses: { 200: jsonContent(promoEnvelopeSchema), ...commonResponses }
});

const deletePromo = createRoute({
  method: 'delete',
  path: '/{id}',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(successResponseSchema), ...commonResponses }
});

export const routes = { listPromos, createPromo, togglePromo, deletePromo };
export type Routes = typeof routes;
