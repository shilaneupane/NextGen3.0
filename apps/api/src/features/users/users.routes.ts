import { commonResponses, idParamSchema, jsonBody, jsonContent } from '@/lib/openapi-utils';
import { createRoute, z } from '@hono/zod-openapi';
import {
  accessBodySchema,
  banBodySchema,
  createAdminBodySchema,
  profileBodySchema,
  userEnvelopeSchema,
  userResponseSchema,
  usersPageSchema,
  usersQuerySchema
} from './users.types';

const tags = ['Users'];

const getMe = createRoute({
  method: 'get',
  path: '/me',
  tags,
  responses: {
    200: jsonContent(z.object({ user: userResponseSchema.nullable() })),
    ...commonResponses
  }
});

const updateMe = createRoute({
  method: 'patch',
  path: '/me',
  tags,
  request: jsonBody(profileBodySchema),
  responses: { 200: jsonContent(userEnvelopeSchema), ...commonResponses }
});

const listUsers = createRoute({
  method: 'get',
  path: '/',
  tags,
  request: { query: usersQuerySchema },
  responses: { 200: jsonContent(usersPageSchema), ...commonResponses }
});

const createAdmin = createRoute({
  method: 'post',
  path: '/admins',
  tags,
  request: jsonBody(createAdminBodySchema),
  responses: { 201: jsonContent(userEnvelopeSchema), ...commonResponses }
});

const updateAccess = createRoute({
  method: 'patch',
  path: '/{id}/access',
  tags,
  request: { params: idParamSchema, ...jsonBody(accessBodySchema) },
  responses: { 200: jsonContent(userEnvelopeSchema), ...commonResponses }
});

const updateBan = createRoute({
  method: 'patch',
  path: '/{id}/ban',
  tags,
  request: { params: idParamSchema, ...jsonBody(banBodySchema) },
  responses: { 200: jsonContent(userEnvelopeSchema), ...commonResponses }
});

export const routes = { getMe, updateMe, listUsers, createAdmin, updateAccess, updateBan };
export type Routes = typeof routes;
