import type { Metadata } from "next";
import { TeacherActionForm } from "@/components/teacher/teacher-forms";
export const metadata: Metadata = { title: "Мұғалім қатысуы" };
export default function TeacherAttendancePage() { return <><div className="demo-breadcrumb">Мұғалім / Қатысу</div><div className="demo-heading"><div><h1>Қатысуды белгілеу</h1><p>Өз сыныбыңыз бен сабағыңыз бойынша attendance сақтаңыз.</p></div><div className="demo-date">ДЕМО ДЕРЕК</div></div><section className="demo-panel"><TeacherActionForm kind="attendance" /></section><section className="demo-panel"><h2>Соңғы белгілеулер</h2><div className="teacher-alert">8А · Информатика · 24 оқушының 22-сі қатысты.</div><div className="teacher-alert">9А · Информатика · 1 оқушы себепті босатылды.</div></section></>; }
