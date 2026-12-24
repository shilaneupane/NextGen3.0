import type { AppRouteHandler } from '@/lib/types';
import type { Routes } from './platform.routes';
import * as service from './platform.service';

const getConfig: AppRouteHandler<Routes['getConfig']> = async (c) =>
  c.json(service.getConfig(), 200);

const getHome: AppRouteHandler<Routes['getHome']> = async (c) =>
  c.json(await service.getHome(), 200);

export const handlers = { getConfig, getHome };
