import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole, Sparkles } from "lucide-react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Жүйеге кіру" };
export default function LoginPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return <main className="demo-page"><header className="demo-topbar"><Link className="brand" href="/"><span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span></Link><Link href="/">← Басты бет</Link></header><div className="login-shell"><section className="login-panel"><LockKeyhole size={21} /><h1>Қош келдіңіз.</h1><p>Мектеп аккаунтыңызбен кіріңіз.</p>{configured ? <AuthForm /> : <><div className="login-info">Бұл preview нұсқасында Supabase Auth credentials орнатылмаған. Демо ортаны тіркелусіз көре аласыз.</div><Link className="button button-blue" href="/app">Демо ортаны ашу <Sparkles size={14} /></Link></>}</section></div></main>;
}