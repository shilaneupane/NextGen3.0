import { z } from '@hono/zod-openapi';
import {
  BOOKING_STATUSES,
  bookingSchema as bookingInputSchema,
  FULFILMENTS,
  SCREEN_FORMATS,
  SEAT_TIERS,
  snackOrderSchema,
  TITLE_LAYOUTS
} from '@repo/shared';

export const breakdownSchema = z.object({
  subtotalCents: z.number(),
  discountCents: z.number(),
  feeCents: z.number(),
  taxCents: z.number(),
  totalCents: z.number()
});

export const bookingSeatSchema = z.object({
  seat: z.string(),
  tier: z.enum(SEAT_TIERS),
  priceCents: z.number()
});

export const bookingSnackSchema = z.object({
  name: z.string(),
  size: z.string(),
  flavour: z.string(),
  qty: z.number(),
  unitPriceCents: z.number()
});

export const quoteSchema = z.object({
  seats: z.array(bookingSeatSchema),
  snacks: z.array(bookingSnackSchema.extend({ snackId: z.string() })),
  breakdown: breakdownSchema,
  promo: z.object({ code: z.string(), label: z.string(), percentOff: z.number() }).nullable(),
  promoError: z.string().nullable()
});
export type QuoteSchema = z.infer<typeof quoteSchema>;

export const bookingResponseSchema = z.object({
  id: z.string(),
  code: z.string(),
  status: z.enum(BOOKING_STATUSES),
  /** What the QR code holds. Sent only to the person who booked. */
  ticketToken: z.string().nullable(),
  fulfilment: z.enum(FULFILMENTS),
  holdExpiresAt: z.string().nullable(),
  createdAt: z.string(),
  checkedInAt: z.string().nullable(),
  cancelReason: z.string().nullable(),
  refundedCents: z.number(),
  paidCents: z.number(),
  /** Share of the price returned if it is cancelled now. */
  refundPercent: z.number(),
  pendingPaymentId: z.string().nullable(),
  startsAt: z.string(),
  ended: z.boolean(),
  format: z.enum(SCREEN_FORMATS),
  screenName: z.string(),
  customer: z.object({ name: z.string(), email: z.string() }),
  movie: z.object({
    title: z.string(),
    slug: z.string(),
    certificate: z.string(),
    durationMinutes: z.number(),
    posterUrl: z.string(),
    stillUrl: z.string(),
    accent: z.string(),
    titleLayout: z.enum(TITLE_LAYOUTS)
  }),
  cinema: z.object({ id: z.string(), name: z.string(), address: z.string(), city: z.string() }),
  seats: z.array(bookingSeatSchema),
  snacks: z.array(bookingSnackSchema)
});
export type BookingSchema = z.infer<typeof bookingResponseSchema>;

export const bookingBodySchema = bookingInputSchema;
export const snackOrderBodySchema = snackOrderSchema;

export const heldBookingSchema = z.object({ bookingId: z.string(), paymentId: z.string() });
export type HeldBookingSchema = z.infer<typeof heldBookingSchema>;

export const bookingEnvelopeSchema = z.object({ booking: bookingResponseSchema });
export const bookingListSchema = z.object({ bookings: z.array(bookingResponseSchema) });

export const managedBookingsQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  status: z.enum(['confirmed', 'cancelled']).optional(),
  page: z.coerce.number().int().min(1).default(1)
});
export const managedBookingsSchema = bookingListSchema.extend({
  total: z.number(),
  page: z.number(),
  pageSize: z.number()
});
export type ManagedBookingsSchema = z.infer<typeof managedBookingsSchema>;

export const mailResultSchema = z.object({
  delivered: z.boolean(),
  previewUrl: z.string().nullable()
});

export const checkInBodySchema = z.object({ ticket: z.string().trim().min(4).max(80) });
export const checkInResultSchema = z.object({
  result: z.enum(['admitted', 'already_used', 'cancelled', 'wrong_day']),
  message: z.string(),
  booking: bookingResponseSchema
});
export type CheckInResultSchema = z.infer<typeof checkInResultSchema>;
