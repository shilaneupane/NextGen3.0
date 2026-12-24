import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(8, 'Passwords are at least 8 characters')
});
export type LoginInput = z.infer<typeof loginSchema>;

export const signupSchema = loginSchema.extend({
  name: z.string().trim().min(2, 'Enter your name').max(80)
});
export type SignupInput = z.infer<typeof signupSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[+\d\s-]*$/, 'Use digits, spaces, + or -')
});
export type ProfileInput = z.infer<typeof profileSchema>;
