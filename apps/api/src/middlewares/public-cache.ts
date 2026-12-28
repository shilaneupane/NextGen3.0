import { env } from '@/config/env.config';
import { logger } from '@/lib/logger';
import type { AppEnv } from '@/lib/types';
import { dangerouslyDeleteByTag } from '@vercel/functions';
import { createMiddleware } from 'hono/factory';

const TAG = 'catalogue';
/** Seat counts move all day. Films, cinemas and snacks only change when staff save something. */
const TIMES = { fresh: 15, stale: 60 };
const CATALOGUE = { fresh: 60, stale: 3_600 };

const CATALOGUE_PATH =
  /^\/api\/(platform\/(home|config)|(movies|cinemas)(\/slug\/[^/]+)?|snacks|reviews\/movie\/[^/]+)$/;
const STAFF_WRITES = /^\/api\/(movies|cinemas|snacks|showtimes|reviews|payouts|settings)(\/|$)/;

type Saved = { body: string; until: number };
const memory = new Map<string, Saved>();

const clear = async () => {
  memory.clear();
  if (!env.onVercel) return;
  await dangerouslyDeleteByTag(TAG).catch((error: unknown) =>
    logger.warn({ err: error }, 'Saved pages were not cleared, they renew within a minute')
  );
};

const lifetime = (path: string) => {
  if (path === '/api/showtimes') return TIMES;
  return CATALOGUE_PATH.test(path) ? CATALOGUE : null;
};

/**
 * What everybody sees the same is answered from a copy: Vercel's network on the live site, and
 * this process's memory elsewhere. Saving something in the staff area throws the copies away.
 */
export const publicCache = createMiddleware<AppEnv>(async (c, next) => {
  const { method, path } = c.req;
  if (method !== 'GET') {
    await next();
    if (c.res.ok && STAFF_WRITES.test(path)) await clear();
    return;
  }
  const life = lifetime(path);
  if (!life) return next();

  const key = c.req.url;
  const saved = env.onVercel ? undefined : memory.get(key);
  if (saved && saved.until > Date.now()) {
    return c.body(saved.body, 200, { 'Content-Type': 'application/json' });
  }
  await next();
  if (!c.res.ok) return;
  if (env.onVercel) {
    c.header(
      'Vercel-CDN-Cache-Control',
      `public, max-age=${life.fresh}, stale-while-revalidate=${life.stale}`
    );
    c.header('Vercel-Cache-Tag', TAG);
    return;
  }
  if (memory.size > 200) memory.clear();
  memory.set(key, { body: await c.res.clone().text(), until: Date.now() + life.fresh * 1000 });
});
