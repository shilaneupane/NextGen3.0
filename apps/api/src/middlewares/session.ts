import { auth } from '@/lib/auth';
import { UPLOADS_PATH } from '@/lib/constants';
import type { AppEnv } from '@/lib/types';
import { createMiddleware } from 'hono/factory';

export const authMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  // Pictures are for everyone, so there is nobody to look up.
  if (c.req.path.startsWith(UPLOADS_PATH)) {
    c.set('user', null);
    c.set('session', null);
    return next();
  }
  const result = await auth.api.getSession({ headers: c.req.raw.headers });
  c.set('user', result?.user ?? null);
  c.set('session', result?.session ?? null);
  await next();
});
