import { z } from '@hono/zod-openapi';
import { SNACK_CATEGORIES, snackSchema as snackInputSchema } from '@repo/shared';

export const snackResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(SNACK_CATEGORIES),
  description: z.string(),
  basePriceCents: z.number(),
  sizes: z.array(z.object({ label: z.string(), deltaCents: z.number() })),
  flavours: z.array(z.string()),
  imageUrl: z.string(),
  available: z.boolean()
});
export type SnackSchema = z.infer<typeof snackResponseSchema>;

/** `trending` marks what people really ordered most in the last weeks. */
export const menuSnackSchema = snackResponseSchema.extend({ trending: z.boolean() });
export type MenuSnackSchema = z.infer<typeof menuSnackSchema>;

export const snackListSchema = z.object({ snacks: z.array(menuSnackSchema) });
export const snackEnvelopeSchema = z.object({ snack: snackResponseSchema });
export const snackBodySchema = snackInputSchema;
