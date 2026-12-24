import { cinemaResponseSchema } from '@/features/cinemas/cinemas.types';
import { movieResponseSchema } from '@/features/movies/movies.types';
import { z } from '@hono/zod-openapi';

export const platformConfigSchema = z.object({
  googleEnabled: z.boolean(),
  payments: z.enum(['stripe', 'demo', 'off']),
  emailConnected: z.boolean()
});
export type PlatformConfigSchema = z.infer<typeof platformConfigSchema>;

export const homeSchema = z.object({
  movies: z.array(movieResponseSchema),
  cinemas: z.array(cinemaResponseSchema)
});
export type HomeSchema = z.infer<typeof homeSchema>;
