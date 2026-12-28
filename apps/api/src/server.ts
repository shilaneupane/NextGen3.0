import { env } from '@/config/env.config';
import { moveOldUploads } from '@/features/uploads/uploads.service';
import app from '@/index';
import { ensureSuperadmin, waitForDatabase } from '@/lib/bootstrap';
import { OUTBOX_DIR } from '@/lib/constants';
import { logger } from '@/lib/logger';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';

if (!env.isProduction) {
  app.use(`/${OUTBOX_DIR}/*`, serveStatic({ root: './' }));
}

await waitForDatabase();
await ensureSuperadmin().catch((error: unknown) => {
  logger.error({ error }, 'Could not create the super admin account. Run "npm run setup" first');
});

await moveOldUploads()
  .then((moved) => {
    if (moved) logger.info(`${moved} pictures moved from this computer to the database`);
  })
  .catch((error: unknown) => {
    logger.error({ error }, 'Old pictures were not moved. Run "npm run db:push" and start again');
  });

serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  logger.info(`NextGen Cinema API on http://localhost:${info.port} (docs at /docs)`);
  logger.info(
    `Payments: ${env.stripeEnabled ? 'Stripe' : env.demoPaymentsEnabled ? 'demo' : 'off'}. Email: ${env.mailProvider}. Google sign-in: ${env.googleEnabled ? 'on' : 'off'}`
  );
});
