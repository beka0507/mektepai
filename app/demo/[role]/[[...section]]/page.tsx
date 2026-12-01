import { notFound } from "next/navigation";
import { roles, type Role } from "@/lib/showcase/data";
import { Showcase } from "@/components/showcase/showcase";
import type { Metadata } from "next";
export const metadata:Metadata={title:"MektepAI · Демо",robots:{index:false,follow:false}};
export default async function DemoPage({params}:{params:Promise<{role:string;section?:string[]}>}){
 const {role,section=[]}=await params;
 if(!Object.hasOwn(roles,role))notFound();
 const key=section[0]||"home";
 if(!roles[role as Role].includes(key)||section.length>1)notFound();
 return <Showcase role={role as Role} section={key}/>;
}
