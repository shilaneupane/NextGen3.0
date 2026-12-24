import type { AppRouteHandler } from '@/lib/types';
import { requireRole } from '@/lib/utils';
import type { Routes } from './reports.routes';
import * as service from './reports.service';

const getReport: AppRouteHandler<Routes['getReport']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  return c.json(await service.getReport(user, c.req.valid('query')), 200);
};

export const handlers = { getReport };
