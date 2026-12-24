import { z } from 'zod';
import { FULFILMENTS, MAX_SEATS_PER_BOOKING } from '../lib/constants';

export const snackLineSchema = z.object({
  snackId: z.string().min(1),
  size: z.string().min(1).max(60),
  flavour: z.string().max(60),
  qty: z.number().int().min(1).max(10)
});
export type SnackLineInput = z.infer<typeof snackLineSchema>;

export const bookingSchema = z.object({
  showtimeId: z.string().min(1),
  seats: z
    .array(z.string().regex(/^[A-Z]\d{1,2}$/))
    .min(1, 'Choose at least one seat')
    .max(MAX_SEATS_PER_BOOKING, `You can book up to ${MAX_SEATS_PER_BOOKING} seats at a time`)
    .refine((seats) => new Set(seats).size === seats.length, 'Each seat can only be chosen once'),
  snacks: z.array(snackLineSchema).max(20),
  fulfilment: z.enum(FULFILMENTS),
  promoCode: z.string().trim().max(24).optional()
});
export type BookingInput = z.infer<typeof bookingSchema>;

export const snackOrderSchema = z.object({
  snacks: z.array(snackLineSchema).min(1, 'Add a snack first').max(20),
  fulfilment: z.enum(FULFILMENTS)
});
export type SnackOrderInput = z.infer<typeof snackOrderSchema>;

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(10),
  body: z.string().trim().min(4, 'Write a few words').max(1000)
});
export type ReviewInput = z.infer<typeof reviewSchema>;
