import { z } from '@hono/zod-openapi';
import {
  MOVIE_STATUSES,
  movieSchema as movieInputSchema,
  SCREEN_FORMATS,
  TITLE_LAYOUTS
} from '@repo/shared';

export const movieResponseSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  tagline: z.string(),
  synopsis: z.string(),
  genres: z.array(z.string()),
  language: z.string(),
  durationMinutes: z.number(),
  certificate: z.string(),
  status: z.enum(MOVIE_STATUSES),
  releaseDate: z.string(),
  director: z.string(),
  castNames: z.array(z.string()),
  formats: z.array(z.enum(SCREEN_FORMATS)),
  posterUrl: z.string(),
  stillUrl: z.string(),
  trailerUrl: z.string(),
  accent: z.string(),
  titleLayout: z.enum(TITLE_LAYOUTS),
  featured: z.boolean(),
  /** Average of audience reviews, out of 10. Null until someone has reviewed it. */
  rating: z.number().nullable(),
  reviewCount: z.number()
});
export type MovieSchema = z.infer<typeof movieResponseSchema>;

export const movieListSchema = z.object({ movies: z.array(movieResponseSchema) });
export const movieEnvelopeSchema = z.object({ movie: movieResponseSchema });
export const movieBodySchema = movieInputSchema;
