import type { AppRouteHandler } from '@/lib/types';
import { requireRole } from '@/lib/utils';
import type { Routes } from './showtimes.routes';
import * as service from './showtimes.service';

const listShowtimes: AppRouteHandler<Routes['listShowtimes']> = async (c) =>
  c.json({ showtimes: await service.listUpcoming(c.req.valid('query')) }, 200);

const listManagedShowtimes: AppRouteHandler<Routes['listManagedShowtimes']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  return c.json({ showtimes: await service.listManaged(user, c.req.valid('query')) }, 200);
};

const getSeatMap: AppRouteHandler<Routes['getSeatMap']> = async (c) =>
  c.json(await service.getSeatMap(c.req.valid('param').id, c.var.user?.id), 200);

const createShowtime: AppRouteHandler<Routes['createShowtime']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  return c.json({ showtime: await service.createShowtime(user, c.req.valid('json')) }, 201);
};

const updatePrice: AppRouteHandler<Routes['updatePrice']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  const { basePriceCents } = c.req.valid('json');
  return c.json(
    { showtime: await service.updatePrice(user, c.req.valid('param').id, basePriceCents) },
    200
  );
};

const cancelShowtime: AppRouteHandler<Routes['cancelShowtime']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  await service.cancelShowtime(user, c.req.valid('param').id);
  return c.json({ success: true as const }, 200);
};

export const handlers = {
  listShowtimes,
  listManagedShowtimes,
  getSeatMap,
  createShowtime,
  updatePrice,
  cancelShowtime
};
