import { useDemoStore } from "@/services/adapters/demo/demo-store";

export const notificationService = {
  listForUser(userId: string) {
    return useDemoStore
      .getState()
      .notifications.filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  unreadCount(userId: string) {
    return notificationService.listForUser(userId).filter((n) => !n.readAt).length;
  },

  markRead(notificationId: string) {
    useDemoStore.getState().markNotificationRead(notificationId);
  },

  markAllRead(userId: string) {
    useDemoStore.getState().markAllNotificationsRead(userId);
  },
};