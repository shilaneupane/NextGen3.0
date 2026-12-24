import { z } from '@hono/zod-openapi';

export const notificationSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  href: z.string().nullable(),
  readAt: z.string().nullable(),
  createdAt: z.string()
});
export type NotificationSchema = z.infer<typeof notificationSchema>;

export const notificationListSchema = z.object({
  notifications: z.array(notificationSchema),
  unread: z.number()
});
export type NotificationListSchema = z.infer<typeof notificationListSchema>;
