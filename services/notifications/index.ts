import { DEMO_NOTIFICATIONS } from "@/lib/demo/notifications";
import { getDispatchedNotifications, dispatchNotification } from "@/services/schools/operations";
import type { Notification, NotificationCategory, NotificationFilter, NotificationPriority } from "@/types/notification";

export async function getUserNotifications(filter: NotificationFilter = "all"): Promise<{ source:"demo"|"supabase"; notifications: Notification[] }> {
  const all = [...getDispatchedNotifications(), ...DEMO_NOTIFICATIONS];
  const notifications = filter === "all" ? all : filter === "unread" ? all.filter((n) => !n.readAt) : all.filter((n) => n.category === filter);
  return { source: "demo", notifications };
}
export async function getUnreadNotifications(){return getUserNotifications("unread");}
export async function getNotificationById(id:string){
  const all = [...getDispatchedNotifications(), ...DEMO_NOTIFICATIONS];
  return {source:"demo" as const, notification: all.find(n => n.id === id) || null};
}
export async function markAsRead(id:string){
  const all = [...getDispatchedNotifications(), ...DEMO_NOTIFICATIONS];
  const item = all.find(n => n.id === id);
  if (item) item.readAt = new Date().toISOString();
  return {ok: Boolean(item)};
}
export async function markAllAsRead(){
  const all = [...getDispatchedNotifications(), ...DEMO_NOTIFICATIONS];
  all.forEach(n => { n.readAt = new Date().toISOString(); });
  return {ok:true};
}
export async function getUnreadCount(){
  const all = [...getDispatchedNotifications(), ...DEMO_NOTIFICATIONS];
  return {source:"demo" as const, count: all.filter(n => !n.readAt).length};
}
export async function createNotification(input:Omit<Notification,"id"|"createdAt"|"readAt">){
  const item = dispatchNotification("all", input.category, input.title, input.message);
  return {source:"demo" as const, notification: item};
}
export async function createBulkNotifications(input:Omit<Notification,"id"|"createdAt"|"readAt">[]){return {source:"demo" as const,count:input.length};}
export async function deleteNotification(id:string){return {ok:DEMO_NOTIFICATIONS.some(n=>n.id===id)};}
export async function expireNotifications(){return {ok:true};}
export async function getNotificationPreferences(){return {source:"demo" as const,preferences:{schoolAnnouncements:true,assignments:true,grades:true,attendance:true,events:true,emergency:true}};}
export async function updateNotificationPreferences(preferences:Record<string,boolean>){void preferences;return {ok:true};}
export function notificationCategoryLabel(category:NotificationCategory){return {urgent:"Шұғыл",school:"Мектеп",study:"Оқу",personal:"Жеке"}[category];}
export function notificationPriorityLabel(priority:NotificationPriority){return {low:"Төмен",normal:"Қалыпты",high:"Маңызды",critical:"Критикалық"}[priority];}
