import type { Metadata } from "next";
import { getUserNotifications } from "@/services/notifications";
import { NotificationPage } from "@/components/notifications/notification-page";
export const metadata: Metadata={title:"Deputy хабарламалары"};
export default async function DeputyNotificationsPage(){const {notifications}=await getUserNotifications();return <NotificationPage title="Deputy хабарламалары" description="Операциялық, attendance және мектеп хабарламалары." notifications={notifications}/>;}
