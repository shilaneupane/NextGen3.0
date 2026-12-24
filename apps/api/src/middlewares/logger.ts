import { logger } from '@/lib/logger';
import type { AppEnv } from '@/lib/types';
import { createMiddleware } from 'hono/factory';

export const loggerMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const start = performance.now();
  const log = logger.child({ requestId: c.get('requestId') });
  c.set('log', log);
  await next();
  const duration = Math.round(performance.now() - start);
  const level = c.res.status >= 500 ? 'error' : c.res.status >= 400 ? 'warn' : 'info';
  log[level](`${c.req.method} ${c.req.path} ${c.res.status} ${duration}ms`);
});
