import { z } from '@hono/zod-openapi';
import {
  cinemaSchema as cinemaInputSchema,
  screenSchema as screenInputSchema,
  SCREEN_FORMATS
} from '@repo/shared';

export const screenResponseSchema = z.object({
  id: z.string(),
  cinemaId: z.string(),
  name: z.string(),
  format: z.enum(SCREEN_FORMATS),
  rows: z.number(),
  cols: z.number(),
  premiumRows: z.array(z.number()),
  reclinerRows: z.array(z.number()),
  blockedSeats: z.array(z.string())
});
export type ScreenSchema = z.infer<typeof screenResponseSchema>;

export const cinemaResponseSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  city: z.string(),
  address: z.string(),
  amenities: z.array(z.string()),
  imageUrl: z.string(),
  active: z.boolean(),
  screens: z.array(screenResponseSchema)
});
export type CinemaSchema = z.infer<typeof cinemaResponseSchema>;

export const cinemaListSchema = z.object({ cinemas: z.array(cinemaResponseSchema) });
export const cinemaEnvelopeSchema = z.object({ cinema: cinemaResponseSchema });
export const screenEnvelopeSchema = z.object({ screen: screenResponseSchema });
export const cinemaBodySchema = cinemaInputSchema;
export const screenBodySchema = screenInputSchema;
export const screenParamSchema = z.object({ screenId: z.string().min(1) });
