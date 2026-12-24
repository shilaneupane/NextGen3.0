import { env } from '@/config/env.config';
import app from '@/index';
import { ensureSuperadmin, waitForDatabase } from '@/lib/bootstrap';
import { LOCAL_UPLOAD_DIR, OUTBOX_DIR } from '@/lib/constants';
import { logger } from '@/lib/logger';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';

app.use(`/${LOCAL_UPLOAD_DIR}/*`, serveStatic({ root: './' }));
if (!env.isProduction) {
  app.use(`/${OUTBOX_DIR}/*`, serveStatic({ root: './' }));
}

await waitForDatabase();
await ensureSuperadmin().catch((error: unknown) => {
  logger.error({ error }, 'Could not create the super admin account. Run "npm run setup" first');
});

serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  logger.info(`NextGen Cinema API on http://localhost:${info.port} (docs at /docs)`);
  logger.info(
    `Payments: ${env.stripeEnabled ? 'Stripe' : env.demoPaymentsEnabled ? 'demo' : 'off'}. Email: ${env.mailProvider}. Google sign-in: ${env.googleEnabled ? 'on' : 'off'}`
  );
});
