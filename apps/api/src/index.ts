import { env } from '@/config/env.config';
import bookings from '@/features/bookings';
import checkout from '@/features/checkout';
import cinemas from '@/features/cinemas';
import movies from '@/features/movies';
import notifications from '@/features/notifications';
import payouts from '@/features/payouts';
import platform from '@/features/platform';
import promos from '@/features/promos';
import reports from '@/features/reports';
import reviews from '@/features/reviews';
import settings from '@/features/settings';
import showtimes from '@/features/showtimes';
import snacks from '@/features/snacks';
import uploads from '@/features/uploads';
import users from '@/features/users';
import { auth } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { loggerMiddleware } from '@/middlewares/logger';
import { publicCache } from '@/middlewares/public-cache';
import { authMiddleware } from '@/middlewares/session';
import { OpenAPIHono } from '@hono/zod-openapi';
import { Scalar } from '@scalar/hono-api-reference';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import { requestId } from 'hono/request-id';

const app = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook });

app.use('*', cors({ origin: env.FRONTEND_URLS, credentials: true }));
app.use('*', requestId());
app.use('*', loggerMiddleware);
app.on(['POST', 'GET'], '/api/auth/*', (c) => auth.handler(c.req.raw));
app.use('/api/*', publicCache);
app.use('/api/*', authMiddleware);

app.get('/health', (c) => c.json({ ok: true }));

export const apiRoutes = app
  .route('/api/platform', platform)
  .route('/api/users', users)
  .route('/api/movies', movies)
  .route('/api/cinemas', cinemas)
  .route('/api/showtimes', showtimes)
  .route('/api/snacks', snacks)
  .route('/api/bookings', bookings)
  .route('/api/checkout', checkout)
  .route('/api/payouts', payouts)
  .route('/api/promos', promos)
  .route('/api/reviews', reviews)
  .route('/api/notifications', notifications)
  .route('/api/reports', reports)
  .route('/api/settings', settings)
  .route('/api/uploads', uploads);

app.notFound((c) => c.json({ success: false as const, message: 'Not Found' }, 404));

app.onError((err, c) => {
  if (err instanceof HTTPException) {
    if (err.res) return err.res;
    return c.json(
      { success: false as const, message: err.message || 'Request failed' },
      err.status
    );
  }
  logger.error({ err, path: c.req.path }, 'Unhandled error');
  return c.json(
    { success: false as const, message: env.isProduction ? 'Something went wrong' : err.message },
    500
  );
});

app.doc('/openapi.json', {
  openapi: '3.0.0',
  info: { title: 'NextGen Cinema API', version: '1.0.0' }
});
app.get('/docs', Scalar({ url: '/openapi.json' }));

export default app;
export type AppType = typeof apiRoutes;

export * from '@/features/bookings/bookings.types';
export * from '@/features/checkout/checkout.types';
export * from '@/features/cinemas/cinemas.types';
export * from '@/features/movies/movies.types';
export * from '@/features/notifications/notifications.types';
export * from '@/features/payouts/payouts.types';
export * from '@/features/platform/platform.types';
export * from '@/features/promos/promos.types';
export * from '@/features/reports/reports.types';
export * from '@/features/reviews/reviews.types';
export * from '@/features/settings/settings.types';
export * from '@/features/showtimes/showtimes.types';
export * from '@/features/snacks/snacks.types';
export * from '@/features/uploads/uploads.types';
export * from '@/features/users/users.types';
