import { z } from '@hono/zod-openapi';

export const reportQuerySchema = z.object({
  days: z.coerce.number().int().min(7).max(90).default(14),
  cinemaId: z.string().optional()
});

const shareSchema = z.object({
  id: z.string(),
  name: z.string(),
  netCents: z.number(),
  tickets: z.number()
});

export const reportSchema = z.object({
  days: z.number(),
  netCents: z.number(),
  refundedCents: z.number(),
  snackCents: z.number(),
  ticketsSold: z.number(),
  bookings: z.number(),
  cancelled: z.number(),
  daily: z.array(z.object({ day: z.string(), netCents: z.number() })),
  movies: z.array(shareSchema),
  cinemas: z.array(shareSchema),
  today: z.array(
    z.object({
      showtimeId: z.string(),
      movieTitle: z.string(),
      cinemaName: z.string(),
      screenName: z.string(),
      startsAt: z.string(),
      seatsTotal: z.number(),
      seatsLeft: z.number()
    })
  )
});
export type ReportSchema = z.infer<typeof reportSchema>;
