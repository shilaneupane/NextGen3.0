import { z } from '@hono/zod-openapi';
import { createAdminSchema, profileSchema, USER_ROLES, userAccessSchema } from '@repo/shared';

export const userResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  image: z.string().nullable(),
  phone: z.string(),
  role: z.enum(USER_ROLES),
  cinemaId: z.string().nullable(),
  loyaltyPoints: z.number(),
  banned: z.boolean(),
  createdAt: z.string()
});
export type UserSchema = z.infer<typeof userResponseSchema>;

export const managedUserSchema = userResponseSchema.extend({
  cinemaName: z.string().nullable(),
  bookingCount: z.number()
});
export type ManagedUserSchema = z.infer<typeof managedUserSchema>;

export const userEnvelopeSchema = z.object({ user: userResponseSchema });
export const usersQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  role: z.enum(USER_ROLES).optional(),
  page: z.coerce.number().int().min(1).default(1)
});
export const usersPageSchema = z.object({
  users: z.array(managedUserSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number()
});
export type UsersPageSchema = z.infer<typeof usersPageSchema>;

export const profileBodySchema = profileSchema;
export const createAdminBodySchema = createAdminSchema;
export const accessBodySchema = userAccessSchema;
export const banBodySchema = z.object({ banned: z.boolean() });
