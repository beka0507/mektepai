import type { Metadata } from "next";
import { getParentNotifications } from "@/services/parents/overview";
export const metadata: Metadata={title:"Ата-ана хабарламалары"};
export default async function ParentNotificationsPage(){const {notifications}=await getParentNotifications();return <><div className="demo-heading"><div><h1>Хабарламалар</h1><p>Балаңыздың оқуына және мектепке қатысты жаңалықтар.</p></div><div className="demo-date">ДЕМО ДЕРЕК</div></div><section className="demo-panel">{notifications.map(n=><div className="teacher-alert" key={n.id}><b>{n.title}</b><br/>{n.description}</div>)}</section></>;}
