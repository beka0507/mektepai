import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, UsersRound } from "lucide-react";
import { getTeacherClasses } from "@/services/teachers/classes";
export const metadata: Metadata = { title: "Сыныптарым" };
export default async function TeacherClassesPage() { const { classes, source } = await getTeacherClasses(); return <><div className="demo-breadcrumb">Мұғалім / Сыныптарым</div><div className="demo-heading"><div><h1>Сыныптарым</h1><p>Сіз сабақ беретін және басқаруға рұқсаты бар сыныптар.</p></div><div className="demo-date">{source === "demo" ? "ДЕМО ДЕРЕК" : "SUPABASE"}</div></div><div className="teacher-card-grid">{classes.map((item) => <Link className="teacher-card" href={`/app/teacher/classes/${item.id}`} key={item.id}><UsersRound size={18} /><b>{item.name}</b><small>{item.subject} · {item.room}-кабинет · {item.studentCount} оқушы</small><span>{item.isClassTeacher ? "Class Teacher" : "Пән мұғалімі"}<ArrowRight size={13} /></span></Link>)}</div></>; }
