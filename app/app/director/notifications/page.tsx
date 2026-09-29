import type { Metadata } from "next";
import { getUserNotifications } from "@/services/notifications";
import { NotificationPage } from "@/components/notifications/notification-page";
export const metadata: Metadata={title:"Director хабарламалары"};
export default async function DirectorNotificationsPage(){const {notifications}=await getUserNotifications();return <NotificationPage title="Director хабарламалары" description="Мектеп басқаруы, security және emergency хабарламалары." notifications={notifications}/>;}
