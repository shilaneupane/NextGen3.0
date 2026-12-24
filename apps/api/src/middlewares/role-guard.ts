import type { AppEnv } from '@/lib/types';
import { requireRole } from '@/lib/utils';
import type { UserRole } from '@repo/shared';
import { createMiddleware } from 'hono/factory';

export const roleGuard = (minimum: UserRole) =>
  createMiddleware<AppEnv>(async (c, next) => {
    requireRole(c.var.user, minimum);
    await next();
  });
