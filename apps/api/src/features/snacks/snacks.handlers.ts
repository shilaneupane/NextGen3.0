import type { AppRouteHandler } from '@/lib/types';
import { requireRole } from '@/lib/utils';
import type { Routes } from './snacks.routes';
import * as service from './snacks.service';

const listSnacks: AppRouteHandler<Routes['listSnacks']> = async (c) =>
  c.json({ snacks: await service.listMenu() }, 200);

const createSnack: AppRouteHandler<Routes['createSnack']> = async (c) => {
  requireRole(c.var.user, 'admin');
  return c.json({ snack: await service.createSnack(c.req.valid('json')) }, 201);
};

const updateSnack: AppRouteHandler<Routes['updateSnack']> = async (c) => {
  requireRole(c.var.user, 'admin');
  return c.json(
    { snack: await service.updateSnack(c.req.valid('param').id, c.req.valid('json')) },
    200
  );
};

const deleteSnack: AppRouteHandler<Routes['deleteSnack']> = async (c) => {
  requireRole(c.var.user, 'admin');
  await service.deleteSnack(c.req.valid('param').id);
  return c.json({ success: true as const }, 200);
};

export const handlers = { listSnacks, createSnack, updateSnack, deleteSnack };
