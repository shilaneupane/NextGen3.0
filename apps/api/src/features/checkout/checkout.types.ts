import { bookingSnackSchema, breakdownSchema } from '@/features/bookings/bookings.types';
import { z } from '@hono/zod-openapi';
import { PAYMENT_KINDS, PAYMENT_PROVIDERS, PAYMENT_STATUSES } from '@repo/shared';

export const paymentResponseSchema = breakdownSchema.extend({
  id: z.string(),
  number: z.string(),
  kind: z.enum(PAYMENT_KINDS),
  provider: z.enum(PAYMENT_PROVIDERS),
  status: z.enum(PAYMENT_STATUSES),
  promoCode: z.string().nullable(),
  bookingId: z.string(),
  bookingCode: z.string(),
  showtimeId: z.string(),
  holdExpiresAt: z.string().nullable(),
  movieTitle: z.string(),
  cinemaName: z.string(),
  startsAt: z.string(),
  seats: z.array(z.string()),
  snacks: z.array(bookingSnackSchema)
});
export type PaymentSchema = z.infer<typeof paymentResponseSchema>;

export const paymentEnvelopeSchema = z.object({ payment: paymentResponseSchema });
export const paymentStartSchema = z.object({
  mode: z.enum(PAYMENT_PROVIDERS),
  url: z.string().nullable()
});
export type PaymentStartSchema = z.infer<typeof paymentStartSchema>;

export const demoPaymentBodySchema = z.object({ outcome: z.enum(['approve', 'decline']) });
export const webhookAckSchema = z.object({ received: z.boolean() });
