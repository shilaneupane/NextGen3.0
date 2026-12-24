import type { AppRouteHandler } from '@/lib/types';
import { requireRole } from '@/lib/utils';
import type { Routes } from './settings.routes';
import * as service from './settings.service';

const getSettings: AppRouteHandler<Routes['getSettings']> = async (c) =>
  c.json({ settings: await service.getSettings() }, 200);

const updateSettings: AppRouteHandler<Routes['updateSettings']> = async (c) => {
  requireRole(c.var.user, 'superadmin');
  return c.json({ settings: await service.updateSettings(c.req.valid('json')) }, 200);
};

export const handlers = { getSettings, updateSettings };
