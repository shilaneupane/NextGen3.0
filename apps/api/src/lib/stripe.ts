import { env } from '@/config/env.config';
import { logger } from '@/lib/logger';
import { HTTPException } from 'hono/http-exception';
import Stripe from 'stripe';

/** Webhook endpoints have to be created with this same version. */
const STRIPE_API_VERSION = '2026-12-16.endive';

export const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: STRIPE_API_VERSION, maxNetworkRetries: 3 })
  : null;

export const requireStripe = () => {
  if (!stripe) throw new HTTPException(503, { message: 'Card payments are not set up' });
  return stripe;
};

/** Stripe retries lost connections itself, so what arrives here is final and becomes a clear message. */
export const callStripe = async <T>(run: (client: Stripe) => Promise<T>): Promise<T> => {
  const client = requireStripe();
  try {
    return await run(client);
  } catch (error) {
    if (error instanceof Stripe.errors.StripeCardError) {
      throw new HTTPException(400, { message: error.message });
    }
    if (error instanceof Stripe.errors.StripeConnectionError) {
      logger.warn({ err: error }, 'Stripe could not be reached');
      throw new HTTPException(503, {
        message: 'Stripe could not be reached. Try again in a minute'
      });
    }
    if (error instanceof Stripe.errors.StripeError) {
      logger.error(
        { type: error.type, code: error.code, requestId: error.requestId, reason: error.message },
        'Stripe refused a request'
      );
      throw new HTTPException(502, {
        message: 'Stripe did not accept this, so nothing was changed'
      });
    }
    throw error;
  }
};
