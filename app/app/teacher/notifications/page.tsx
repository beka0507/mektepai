import type { Metadata } from "next";
import { getUserNotifications } from "@/services/notifications";
import { NotificationPage } from "@/components/notifications/notification-page";
export const metadata: Metadata={title:"Teacher хабарламалары"};
export default async function TeacherNotificationsPage(){const {notifications}=await getUserNotifications();return <NotificationPage title="Мұғалім хабарламалары" description="Submission, сабақ және мектеп операциялары." notifications={notifications}/>;}
