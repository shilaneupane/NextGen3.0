import { z } from '@hono/zod-openapi';
import { settingsSchema as settingsInputSchema } from '@repo/shared';

export const settingsResponseSchema = z.object({
  feePercent: z.number(),
  taxPercent: z.number(),
  freeCancelHours: z.number(),
  partialCancelHours: z.number(),
  partialRefundPercent: z.number(),
  bookingsPaused: z.boolean()
});
export type SettingsSchema = z.infer<typeof settingsResponseSchema>;

export const settingsBodySchema = settingsInputSchema;
