import type { AppRouteHandler } from '@/lib/types';
import { requireRole } from '@/lib/utils';
import type { Routes } from './payouts.routes';
import * as service from './payouts.service';

const getPayouts: AppRouteHandler<Routes['getPayouts']> = async (c) => {
  const staff = requireRole(c.var.user, 'admin');
  return c.json(await service.getOverview(staff, c.req.valid('query').cinemaId), 200);
};

const connectStripe: AppRouteHandler<Routes['connectStripe']> = async (c) => {
  const staff = requireRole(c.var.user, 'admin');
  return c.json(await service.connect(staff, c.req.valid('json').cinemaId), 200);
};

export const handlers = { getPayouts, connectStripe };
