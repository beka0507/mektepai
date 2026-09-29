import type { Metadata } from "next";
import { getUserNotifications } from "@/services/notifications";
import { NotificationPage } from "@/components/notifications/notification-page";
export const metadata: Metadata={title:"Ата-ана хабарламалары"};
export default async function ParentNotificationsPage(){const {notifications}=await getUserNotifications();return <NotificationPage title="Ата-ана хабарламалары" description="Балаңыздың оқуына және мектепке қатысты жаңалықтар." notifications={notifications}/>;}
