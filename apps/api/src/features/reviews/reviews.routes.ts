import {
  commonResponses,
  idParamSchema,
  jsonBody,
  jsonContent,
  successResponseSchema
} from '@/lib/openapi-utils';
import { createRoute } from '@hono/zod-openapi';
import {
  movieParamSchema,
  reviewBodySchema,
  reviewEnvelopeSchema,
  reviewListSchema
} from './reviews.types';

const tags = ['Reviews'];

const listReviews = createRoute({
  method: 'get',
  path: '/movie/{movieId}',
  tags,
  request: { params: movieParamSchema },
  responses: { 200: jsonContent(reviewListSchema), ...commonResponses }
});

const saveReview = createRoute({
  method: 'put',
  path: '/movie/{movieId}',
  tags,
  request: { params: movieParamSchema, ...jsonBody(reviewBodySchema) },
  responses: { 200: jsonContent(reviewEnvelopeSchema), ...commonResponses }
});

const deleteReview = createRoute({
  method: 'delete',
  path: '/{id}',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(successResponseSchema), ...commonResponses }
});

export const routes = { listReviews, saveReview, deleteReview };
export type Routes = typeof routes;
