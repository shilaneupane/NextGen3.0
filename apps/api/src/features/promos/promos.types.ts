import { promos } from '@/db/promos.schema';
import { z } from '@hono/zod-openapi';
import { promoSchema as promoInputSchema } from '@repo/shared';
import { createSelectSchema } from 'drizzle-zod';

export const promoResponseSchema = createSelectSchema(promos);
export type PromoSchema = z.infer<typeof promoResponseSchema>;

export const promoEnvelopeSchema = z.object({ promo: promoResponseSchema });
export const promoListSchema = z.object({ promos: z.array(promoResponseSchema) });
export const promoBodySchema = promoInputSchema;
export const promoToggleBodySchema = z.object({ active: z.boolean() });
