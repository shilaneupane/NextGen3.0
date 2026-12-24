import { PAGE_SIZE } from '@/lib/constants';
import type { AppRouteHandler } from '@/lib/types';
import { requireRole, requireUser } from '@/lib/utils';
import { HTTPException } from 'hono/http-exception';
import * as repository from './users.repository';
import type { Routes } from './users.routes';
import * as service from './users.service';

const getMe: AppRouteHandler<Routes['getMe']> = async (c) => {
  const current = c.var.user;
  const row = current ? await repository.findById(current.id) : null;
  return c.json({ user: row ? repository.toUserResponse(row) : null }, 200);
};

const updateMe: AppRouteHandler<Routes['updateMe']> = async (c) => {
  const user = requireUser(c.var.user);
  const updated = await repository.update(user.id, c.req.valid('json'));
  if (!updated) throw new HTTPException(404, { message: 'User not found' });
  return c.json({ user: repository.toUserResponse(updated) }, 200);
};

const listUsers: AppRouteHandler<Routes['listUsers']> = async (c) => {
  requireRole(c.var.user, 'superadmin');
  const { q, role, page } = c.req.valid('query');
  const result = await repository.list({
    q,
    role,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE
  });
  return c.json({ ...result, page, pageSize: PAGE_SIZE }, 200);
};

const createAdmin: AppRouteHandler<Routes['createAdmin']> = async (c) => {
  requireRole(c.var.user, 'superadmin');
  return c.json({ user: await service.createAdmin(c.req.valid('json')) }, 201);
};

const updateAccess: AppRouteHandler<Routes['updateAccess']> = async (c) => {
  const actor = requireRole(c.var.user, 'superadmin');
  return c.json(
    { user: await service.updateAccess(actor, c.req.valid('param').id, c.req.valid('json')) },
    200
  );
};

const updateBan: AppRouteHandler<Routes['updateBan']> = async (c) => {
  const actor = requireRole(c.var.user, 'superadmin');
  const { banned } = c.req.valid('json');
  return c.json({ user: await service.updateBan(actor, c.req.valid('param').id, banned) }, 200);
};

export const handlers = { getMe, updateMe, listUsers, createAdmin, updateAccess, updateBan };
