import type { Metadata } from "next";
import { getParentMessages } from "@/services/parents/overview";
import { ParentActionForm } from "@/components/parent/parent-forms";
export const metadata: Metadata={title:"Ата-ана хабарласуы"};
export default async function ParentMessagesPage(){const {messages}=await getParentMessages();return <><div className="demo-heading"><div><h1>Хабарласу</h1><p>Мұғалімдермен және мектеппен коммуникацияға дайын demo арна.</p></div><div className="demo-date">ДЕМО ДЕРЕК</div></div><div className="teacher-layout"><section className="demo-panel"><h2>Жаңа хабарлама</h2><ParentActionForm kind="message"/></section><section className="demo-panel"><h2>Хабарламалар</h2>{messages.map(m=><div className="teacher-alert" key={m.id}><b>{m.subject}</b><br/><small>{m.sender}</small><br/>{m.body}</div>)}</section></div></>;}
