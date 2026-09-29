import type { Metadata } from "next";
import { getUserNotifications } from "@/services/notifications";
import { NotificationPage } from "@/components/notifications/notification-page";
export const metadata: Metadata={title:"Хабарламалар"};
export default async function NotificationsPage(){const {notifications}=await getUserNotifications();return <NotificationPage title="Хабарламалар" description="Оқу, мектеп және шұғыл хабарламалар бір жерде." notifications={notifications}/>;}
