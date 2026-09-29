import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, UserRound } from "lucide-react";
import { getParentChildren } from "@/services/parents/overview";
import { ParentActionForm } from "@/components/parent/parent-forms";
export const metadata: Metadata = { title: "Балаларым" };
export default async function ParentChildrenPage(){const {children,source}=await getParentChildren();return <><div className="demo-breadcrumb">Ата-ана / Балаларым</div><div className="demo-heading"><div><h1>Балаларым</h1><p>Approved relationship бар балалардың оқу шолуы.</p></div><div className="demo-date">{source==="demo"?"ДЕМО ДЕРЕК":"SUPABASE"}</div></div><div className="teacher-card-grid">{children.map(child=><Link className="teacher-card" href={child.status==="APPROVED"?`/app/parent/children/${child.student.userId}`:"/app/parent/children"} key={child.student.userId}><UserRound size={18}/><b>{child.student.firstName} {child.student.lastName}</b><small>{child.student.className} · {child.status=== "APPROVED"?"Мақұлданған":"Күтуде"}</small><span>Шолуды ашу <ArrowRight size={13}/></span></Link>)}</div><section className="demo-panel"><h2>Баланы қосу</h2><p className="panel-caption">Join code арқылы сұрау жіберіңіз. Ақпарат approve болғаннан кейін ғана ашылады.</p><ParentActionForm kind="link"/></section></>;}
