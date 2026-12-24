import {
  commonResponses,
  idParamSchema,
  jsonBody,
  jsonContent,
  successResponseSchema
} from '@/lib/openapi-utils';
import { createRoute } from '@hono/zod-openapi';
import { snackBodySchema, snackEnvelopeSchema, snackListSchema } from './snacks.types';

const tags = ['Snacks'];

const listSnacks = createRoute({
  method: 'get',
  path: '/',
  tags,
  responses: { 200: jsonContent(snackListSchema), ...commonResponses }
});

const createSnack = createRoute({
  method: 'post',
  path: '/',
  tags,
  request: jsonBody(snackBodySchema),
  responses: { 201: jsonContent(snackEnvelopeSchema), ...commonResponses }
});

const updateSnack = createRoute({
  method: 'put',
  path: '/{id}',
  tags,
  request: { params: idParamSchema, ...jsonBody(snackBodySchema) },
  responses: { 200: jsonContent(snackEnvelopeSchema), ...commonResponses }
});

const deleteSnack = createRoute({
  method: 'delete',
  path: '/{id}',
  tags,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(successResponseSchema), ...commonResponses }
});

export const routes = { listSnacks, createSnack, updateSnack, deleteSnack };
export type Routes = typeof routes;
