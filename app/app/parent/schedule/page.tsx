import type { Metadata } from "next";
import { getParentChildren } from "@/services/parents/overview";
import { getParentSchedule } from "@/services/schedule";
import { ScheduleTimeline } from "@/components/schedule/schedule-timeline";
export const metadata: Metadata={title:"Баланың кестесі"};
export default async function ParentSchedulePage(){const {children}=await getParentChildren();const child=children.find(c=>c.status==="APPROVED");const canonical=child?await getParentSchedule(child.student.userId):{entries:[],source:"demo" as const};return <><div className="demo-heading"><div><h1>Баланың сабақ кестесі</h1><p>{child?.student.firstName??"Мақұлданған оқушы таңдалмаған"}</p></div><div className="demo-date">{canonical.source === "demo" ? "2026–2027 ОҚУ ЖЫЛЫ" : "SUPABASE"}</div></div>{child?<ScheduleTimeline entries={canonical.entries}/>:<p className="studio-empty">Мақұлданған оқушы байланысы жоқ.</p>}</>;}
