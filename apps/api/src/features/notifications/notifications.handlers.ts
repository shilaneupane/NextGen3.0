import type { AppRouteHandler } from '@/lib/types';
import { requireUser } from '@/lib/utils';
import type { Routes } from './notifications.routes';
import * as service from './notifications.service';

const listNotifications: AppRouteHandler<Routes['listNotifications']> = async (c) =>
  c.json(await service.listNotifications(requireUser(c.var.user).id), 200);

const markRead: AppRouteHandler<Routes['markRead']> = async (c) =>
  c.json(await service.markRead(requireUser(c.var.user).id), 200);

export const handlers = { listNotifications, markRead };
