import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { Sparkles } from "lucide-react";

export const metadata: Metadata = { title: "Тіркелу" };
export default function RegisterPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return <main className="demo-page"><header className="demo-topbar"><Link className="brand" href="/"><span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span></Link><Link href="/login">Кіруге оралу</Link></header><div className="login-shell"><section className="login-panel"><h1>Аккаунт жасау.</h1><p>Мектеп әкімшілігі берген email арқылы тіркеліңіз.</p>{configured ? <AuthForm mode="signup" /> : <div className="login-info">Supabase Auth credentials орнатылмаған. Бұл preview-де тіркелу өшірілген.</div>}</section></div></main>;
}