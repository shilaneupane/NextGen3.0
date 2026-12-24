import * as repository from './notifications.repository';
import type { NotificationListSchema } from './notifications.types';

export const listNotifications = async (userId: string): Promise<NotificationListSchema> => {
  const notifications = await repository.listForUser(userId);
  return { notifications, unread: notifications.filter((n) => !n.readAt).length };
};

export const markRead = async (userId: string) => {
  await repository.markAllRead(userId);
  return listNotifications(userId);
};
