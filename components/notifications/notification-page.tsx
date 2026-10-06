import type { Notification } from "@/types/notification";
import { NotificationCenter } from "@/components/notifications/notification-center";
export function NotificationPage({title,description,notifications}:{title:string;description:string;notifications:Notification[]}){return <><div className="demo-heading"><div><h1>{title}</h1><p>{description}</p></div><div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div></div><NotificationCenter initial={notifications}/></>;}
