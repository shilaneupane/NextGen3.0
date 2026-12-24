import { env } from '@/config/env.config';
import { db } from '@/db';
import { user } from '@/db/auth.schema';
import { auth } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { eq, sql } from 'drizzle-orm';

/** `npm run dev` starts the local database and the API together, so give the database time to open. */
export const waitForDatabase = async (attempts = 40) => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      await db.execute(sql`select 1`);
      return;
    } catch (error) {
      if (attempt >= attempts) throw error;
      if (attempt === 1) logger.info('Waiting for the database');
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
};

export const ensureSuperadmin = async () => {
  if (!env.SUPERADMIN_EMAIL || !env.SUPERADMIN_PASSWORD) return;
  const email = env.SUPERADMIN_EMAIL.toLowerCase();
  const [existing] = await db.select().from(user).where(eq(user.email, email)).limit(1);
  if (existing?.role === 'superadmin') return;
  if (existing) {
    logger.warn(
      { email },
      'SUPERADMIN_EMAIL belongs to an ordinary account, so it was not promoted'
    );
    return;
  }
  await auth.api.signUpEmail({
    body: { email, password: env.SUPERADMIN_PASSWORD, name: env.SUPERADMIN_NAME }
  });
  await db
    .update(user)
    .set({ role: 'superadmin', emailVerified: true })
    .where(eq(user.email, email));
  logger.info({ email }, 'Super admin account ready');
  if (env.isProduction && env.SUPERADMIN_PASSWORD.length < 14) {
    logger.warn('The super admin password is short. Change it before customers use the site');
  }
};
