import {
  commonResponses,
  idParamSchema,
  jsonBody,
  jsonContent,
  slugParamSchema,
  successResponseSchema
} from '@/lib/openapi-utils';
import { createRoute } from '@hono/zod-openapi';
import {
  cinemaBodySchema,
  cinemaEnvelopeSchema,
  cinemaListSchema,
  screenBodySchema,
  screenEnvelopeSchema,
  screenParamSchema
} from './cinemas.types';

const tags = ['Cinemas'];

const listCinemas = createRoute({
  method: 'get',
  path: '/',
  tags,
  responses: { 200: jsonContent(cinemaListSchema), ...commonResponses }
});

const listManagedCinemas = createRoute({
  method: 'get',
  path: '/manage',
  tags,
  responses: { 200: jsonContent(cinemaListSchema), ...commonResponses }
});

const getCinema = createRoute({
  method: 'get',
  path: '/slug/{slug}',
  tags,
  request: { params: slugParamSchema },
  responses: { 200: jsonContent(cinemaEnvelopeSchema), ...commonResponses }
});

const createCinema = createRoute({
  method: 'post',
  path: '/',
  tags,
  request: jsonBody(cinemaBodySchema),
  responses: { 201: jsonContent(cinemaEnvelopeSchema), ...commonResponses }
});

const updateCinema = createRoute({
  method: 'put',
  path: '/{id}',
  tags,
  request: { params: idParamSchema, ...jsonBody(cinemaBodySchema) },
  responses: { 200: jsonContent(cinemaEnvelopeSchema), ...commonResponses }
});

const createScreen = createRoute({
  method: 'post',
  path: '/{id}/screens',
  tags,
  request: { params: idParamSchema, ...jsonBody(screenBodySchema) },
  responses: { 201: jsonContent(screenEnvelopeSchema), ...commonResponses }
});

const updateScreen = createRoute({
  method: 'put',
  path: '/screens/{screenId}',
  tags,
  request: { params: screenParamSchema, ...jsonBody(screenBodySchema) },
  responses: { 200: jsonContent(screenEnvelopeSchema), ...commonResponses }
});

const deleteScreen = createRoute({
  method: 'delete',
  path: '/screens/{screenId}',
  tags,
  request: { params: screenParamSchema },
  responses: { 200: jsonContent(successResponseSchema), ...commonResponses }
});

export const routes = {
  listCinemas,
  listManagedCinemas,
  getCinema,
  createCinema,
  updateCinema,
  createScreen,
  updateScreen,
  deleteScreen
};
export type Routes = typeof routes;
