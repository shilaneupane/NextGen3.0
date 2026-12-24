import { auth } from '@/lib/auth';
import type { AppEnv } from '@/lib/types';
import { createMiddleware } from 'hono/factory';

export const authMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const result = await auth.api.getSession({ headers: c.req.raw.headers });
  c.set('user', result?.user ?? null);
  c.set('session', result?.session ?? null);
  await next();
});
