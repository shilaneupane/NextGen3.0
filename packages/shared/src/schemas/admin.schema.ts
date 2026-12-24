import { z } from 'zod';
import { USER_ROLES } from '../lib/constants';
import { signupSchema } from './auth.schema';

export const createAdminSchema = signupSchema.extend({
  cinemaId: z.string().min(1, 'Choose a cinema')
});
export type CreateAdminInput = z.infer<typeof createAdminSchema>;

export const userAccessSchema = z.object({
  role: z.enum(USER_ROLES),
  cinemaId: z.string().nullable()
});
export type UserAccessInput = z.infer<typeof userAccessSchema>;

export const promoSchema = z.object({
  code: z
    .string()
    .trim()
    .min(4, 'At least 4 characters')
    .max(24)
    .regex(/^[A-Z0-9-]+$/, 'Use capital letters, numbers and dashes'),
  label: z.string().trim().min(3, 'Describe the offer').max(80),
  percentOff: z.number('Enter a percentage').int().min(1).max(100),
  maxRedemptions: z.number().int().min(1).max(100000).nullable(),
  expiresAt: z.string().nullable()
});
export type PromoInput = z.infer<typeof promoSchema>;

const percent = z.number('Enter a percentage').int().min(0).max(100);
const hours = z.number('Enter the hours').int().min(0).max(168);

export const settingsSchema = z
  .object({
    feePercent: percent,
    taxPercent: percent,
    freeCancelHours: hours,
    partialCancelHours: hours,
    partialRefundPercent: percent,
    bookingsPaused: z.boolean()
  })
  .refine((v) => v.partialCancelHours <= v.freeCancelHours, {
    path: ['partialCancelHours'],
    message: 'This must be the same as or less than the full refund hours'
  });
export type SettingsInput = z.infer<typeof settingsSchema>;
