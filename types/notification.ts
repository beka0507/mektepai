export type NotificationCategory = "urgent" | "school" | "study" | "personal";
export type NotificationPriority = "low" | "normal" | "high" | "critical";
export type Notification = { id: string; category: NotificationCategory; type: string; title: string; message: string; sourceType: string; sourceId: string | null; priority: NotificationPriority; readAt: string | null; actionUrl: string | null; createdAt: string; expiresAt: string | null };
export type NotificationFilter = "all" | "unread" | NotificationCategory;
export type NotificationPreferences = { schoolAnnouncements: boolean; assignments: boolean; grades: boolean; attendance: boolean; events: boolean; emergency: boolean };
