import type { Metadata } from "next";
import { getParentProfile } from "@/services/parents/overview";
import { ParentActionForm } from "@/components/parent/parent-forms";
export const metadata: Metadata={title:"Ата-ана профилі"};
export default async function ParentProfilePage(){const {profile}=await getParentProfile();return <><div className="demo-breadcrumb">Ата-ана / Профиль</div><div className="demo-heading"><div><h1>{profile.firstName} {profile.lastName}</h1><p>Байланыс ақпараты.</p></div><div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div></div><section className="demo-panel"><div className="profile-readonly"><span>Email</span><b>{profile.email}</b></div><ParentActionForm kind="profile"/></section></>;}
