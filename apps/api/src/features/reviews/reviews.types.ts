import { z } from '@hono/zod-openapi';
import { reviewSchema as reviewInputSchema } from '@repo/shared';

export const reviewResponseSchema = z.object({
  id: z.string(),
  userId: z.string(),
  userName: z.string(),
  rating: z.number(),
  body: z.string(),
  createdAt: z.string()
});
export type ReviewSchema = z.infer<typeof reviewResponseSchema>;

export const reviewListSchema = z.object({ reviews: z.array(reviewResponseSchema) });
export const reviewEnvelopeSchema = z.object({ review: reviewResponseSchema });
export const reviewBodySchema = reviewInputSchema;
export const movieParamSchema = z.object({ movieId: z.string().min(1) });
