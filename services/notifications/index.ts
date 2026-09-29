import { DEMO_NOTIFICATIONS } from "@/lib/demo/notifications";
import type { Notification, NotificationCategory, NotificationFilter, NotificationPriority } from "@/types/notification";

export async function getUserNotifications(filter: NotificationFilter = "all"): Promise<{ source:"demo"|"supabase"; notifications: Notification[] }> { const notifications=filter==="all"?DEMO_NOTIFICATIONS:filter==="unread"?DEMO_NOTIFICATIONS.filter(n=>!n.readAt):DEMO_NOTIFICATIONS.filter(n=>n.category===filter); return {source:"demo",notifications}; }
export async function getUnreadNotifications(){return getUserNotifications("unread");}
export async function getNotificationById(id:string){return {source:"demo" as const,notification:DEMO_NOTIFICATIONS.find(n=>n.id===id)||null};}
export async function markAsRead(id:string){return {ok:DEMO_NOTIFICATIONS.some(n=>n.id===id)};}
export async function markAllAsRead(){return {ok:true};}
export async function getUnreadCount(){return {source:"demo" as const,count:DEMO_NOTIFICATIONS.filter(n=>!n.readAt).length};}
export async function createNotification(input:Omit<Notification,"id"|"createdAt"|"readAt">){return {source:"demo" as const,notification:{...input,id:"demo-notification",createdAt:new Date().toISOString(),readAt:null}};}
export async function createBulkNotifications(input:Omit<Notification,"id"|"createdAt"|"readAt">[]){return {source:"demo" as const,count:input.length};}
export async function deleteNotification(id:string){return {ok:DEMO_NOTIFICATIONS.some(n=>n.id===id)};}
export async function expireNotifications(){return {ok:true};}
export async function getNotificationPreferences(){return {source:"demo" as const,preferences:{schoolAnnouncements:true,assignments:true,grades:true,attendance:true,events:true,emergency:true}};}
export async function updateNotificationPreferences(preferences:Record<string,boolean>){void preferences;return {ok:true};}
export function notificationCategoryLabel(category:NotificationCategory){return {urgent:"Шұғыл",school:"Мектеп",study:"Оқу",personal:"Жеке"}[category];}
export function notificationPriorityLabel(priority:NotificationPriority){return {low:"Төмен",normal:"Қалыпты",high:"Маңызды",critical:"Критикалық"}[priority];}
