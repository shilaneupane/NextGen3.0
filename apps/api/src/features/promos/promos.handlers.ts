import type { AppRouteHandler } from '@/lib/types';
import { requireRole } from '@/lib/utils';
import * as repository from './promos.repository';
import type { Routes } from './promos.routes';
import * as service from './promos.service';

const listPromos: AppRouteHandler<Routes['listPromos']> = async (c) => {
  requireRole(c.var.user, 'superadmin');
  return c.json({ promos: await repository.list() }, 200);
};

const createPromo: AppRouteHandler<Routes['createPromo']> = async (c) => {
  requireRole(c.var.user, 'superadmin');
  return c.json({ promo: await service.createPromo(c.req.valid('json')) }, 201);
};

const togglePromo: AppRouteHandler<Routes['togglePromo']> = async (c) => {
  requireRole(c.var.user, 'superadmin');
  return c.json(
    { promo: await service.togglePromo(c.req.valid('param').id, c.req.valid('json').active) },
    200
  );
};

const deletePromo: AppRouteHandler<Routes['deletePromo']> = async (c) => {
  requireRole(c.var.user, 'superadmin');
  await service.deletePromo(c.req.valid('param').id);
  return c.json({ success: true as const }, 200);
};

export const handlers = { listPromos, createPromo, togglePromo, deletePromo };
