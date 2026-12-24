import {
  commonResponses,
  idParamSchema,
  jsonBody,
  jsonContent,
  slugParamSchema
} from '@/lib/openapi-utils';
import { createRoute, z } from '@hono/zod-openapi';
import { movieBodySchema, movieEnvelopeSchema, movieListSchema } from './movies.types';

const tags = ['Movies'];

const listMovies = createRoute({
  method: 'get',
  path: '/',
  tags,
  responses: { 200: jsonContent(movieListSchema), ...commonResponses }
});

const listAllMovies = createRoute({
  method: 'get',
  path: '/manage',
  tags,
  responses: { 200: jsonContent(movieListSchema), ...commonResponses }
});

const getMovie = createRoute({
  method: 'get',
  path: '/slug/{slug}',
  tags,
  request: { params: slugParamSchema },
  responses: { 200: jsonContent(movieEnvelopeSchema), ...commonResponses }
});

const createMovie = createRoute({
  method: 'post',
  path: '/',
  tags,
  request: jsonBody(movieBodySchema),
  responses: { 201: jsonContent(movieEnvelopeSchema), ...commonResponses }
});

const updateMovie = createRoute({
  method: 'put',
  path: '/{id}',
  tags,
  request: { params: idParamSchema, ...jsonBody(movieBodySchema) },
  responses: { 200: jsonContent(movieEnvelopeSchema), ...commonResponses }
});

const deleteMovie = createRoute({
  method: 'delete',
  path: '/{id}',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(z.object({ archived: z.boolean() })), ...commonResponses }
});

export const routes = {
  listMovies,
  listAllMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie
};
export type Routes = typeof routes;
