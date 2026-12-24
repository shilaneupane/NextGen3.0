import type { AppRouteHandler } from '@/lib/types';
import { cinemaScope, requireRole } from '@/lib/utils';
import * as repository from './cinemas.repository';
import type { Routes } from './cinemas.routes';
import * as service from './cinemas.service';

const listCinemas: AppRouteHandler<Routes['listCinemas']> = async (c) =>
  c.json({ cinemas: await repository.listActive() }, 200);

const listManagedCinemas: AppRouteHandler<Routes['listManagedCinemas']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  return c.json({ cinemas: await repository.listForScope(cinemaScope(user)) }, 200);
};

const getCinema: AppRouteHandler<Routes['getCinema']> = async (c) =>
  c.json({ cinema: await service.getCinema(c.req.valid('param').slug) }, 200);

const createCinema: AppRouteHandler<Routes['createCinema']> = async (c) => {
  requireRole(c.var.user, 'superadmin');
  return c.json({ cinema: await service.createCinema(c.req.valid('json')) }, 201);
};

const updateCinema: AppRouteHandler<Routes['updateCinema']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  const { id } = c.req.valid('param');
  return c.json({ cinema: await service.updateCinema(user, id, c.req.valid('json')) }, 200);
};

const createScreen: AppRouteHandler<Routes['createScreen']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  const { id } = c.req.valid('param');
  return c.json({ screen: await service.createScreen(user, id, c.req.valid('json')) }, 201);
};

const updateScreen: AppRouteHandler<Routes['updateScreen']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  const { screenId } = c.req.valid('param');
  return c.json({ screen: await service.updateScreen(user, screenId, c.req.valid('json')) }, 200);
};

const deleteScreen: AppRouteHandler<Routes['deleteScreen']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  await service.deleteScreen(user, c.req.valid('param').screenId);
  return c.json({ success: true as const }, 200);
};

export const handlers = {
  listCinemas,
  listManagedCinemas,
  getCinema,
  createCinema,
  updateCinema,
  createScreen,
  updateScreen,
  deleteScreen
};
