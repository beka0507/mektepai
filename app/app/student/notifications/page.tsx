import type { Metadata } from "next";
import { getUserNotifications } from "@/services/notifications";
import { NotificationPage } from "@/components/notifications/notification-page";
export const metadata: Metadata={title:"Student хабарламалары"};
export default async function StudentNotificationsPage(){const {notifications}=await getUserNotifications();return <NotificationPage title="Хабарламалар" description="Сабақ, баға, тапсырма және мектеп жаңалықтары." notifications={notifications}/>;}
