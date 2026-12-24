import { z } from '@hono/zod-openapi';
import {
  SCREEN_FORMATS,
  SEAT_TIERS,
  showtimeSchema as showtimeInputSchema,
  TITLE_LAYOUTS
} from '@repo/shared';

export const showtimeResponseSchema = z.object({
  id: z.string(),
  movieId: z.string(),
  movieSlug: z.string(),
  movieTitle: z.string(),
  moviePoster: z.object({
    title: z.string(),
    posterUrl: z.string(),
    accent: z.string(),
    titleLayout: z.enum(TITLE_LAYOUTS)
  }),
  movieCertificate: z.string(),
  cinemaId: z.string(),
  cinemaSlug: z.string(),
  cinemaName: z.string(),
  cinemaCity: z.string(),
  screenId: z.string(),
  screenName: z.string(),
  format: z.enum(SCREEN_FORMATS),
  startsAt: z.string(),
  durationMinutes: z.number(),
  basePriceCents: z.number(),
  seatsTotal: z.number(),
  seatsLeft: z.number()
});
export type ShowtimeSchema = z.infer<typeof showtimeResponseSchema>;

export const showtimeQuerySchema = z.object({
  movieId: z.string().optional(),
  cinemaId: z.string().optional(),
  day: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
});

export const seatMapSchema = z.object({
  showtime: showtimeResponseSchema,
  movie: z.object({
    title: z.string(),
    slug: z.string(),
    certificate: z.string(),
    accent: z.string(),
    stillUrl: z.string(),
    posterUrl: z.string()
  }),
  layout: z.object({
    rows: z.number(),
    cols: z.number(),
    premiumRows: z.array(z.number()),
    reclinerRows: z.array(z.number()),
    blockedSeats: z.array(z.string())
  }),
  tiers: z.array(z.object({ tier: z.enum(SEAT_TIERS), priceCents: z.number() })),
  takenSeats: z.array(z.string()),
  /** False once the show has started or while bookings are paused. */
  open: z.boolean(),
  closedReason: z.string().nullable()
});
export type SeatMapSchema = z.infer<typeof seatMapSchema>;

export const showtimeListSchema = z.object({ showtimes: z.array(showtimeResponseSchema) });
export const showtimeEnvelopeSchema = z.object({ showtime: showtimeResponseSchema });
export const showtimeBodySchema = showtimeInputSchema;
export const showtimePriceBodySchema = showtimeInputSchema.pick({ basePriceCents: true });
