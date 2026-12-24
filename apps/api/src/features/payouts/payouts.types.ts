import { z } from '@hono/zod-openapi';
import { PAYMENT_KINDS } from '@repo/shared';

export const payoutsQuerySchema = z.object({ cinemaId: z.string().min(1) });

export const payoutsSchema = z.object({
  /** `off` means the site has no Stripe key, `none` that this cinema never started. */
  state: z.enum(['off', 'none', 'incomplete', 'active']),
  requirements: z.array(z.string()),
  availableCents: z.number(),
  onTheWayCents: z.number(),
  payments: z.array(
    z.object({
      id: z.string(),
      number: z.string(),
      bookingCode: z.string(),
      kind: z.enum(PAYMENT_KINDS),
      totalCents: z.number(),
      feeCents: z.number(),
      refundedCents: z.number(),
      disputeStatus: z.string().nullable(),
      paidAt: z.string().nullable()
    })
  ),
  payouts: z.array(
    z.object({
      id: z.string(),
      amountCents: z.number(),
      status: z.string(),
      arrivesAt: z.string()
    })
  )
});
export type PayoutsSchema = z.infer<typeof payoutsSchema>;

export const connectSchema = z.object({ url: z.string() });
