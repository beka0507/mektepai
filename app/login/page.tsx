import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole, Sparkles } from "lucide-react";

export const metadata: Metadata = { title: "Жүйеге кіру" };
export default function LoginPage() {
  return <main className="demo-page"><header className="demo-topbar"><Link className="brand" href="/"><span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span></Link><Link href="/">← Басты бет</Link></header><div className="login-shell"><section className="login-panel"><LockKeyhole size={21} /><h1>Қош келдіңіз.</h1><p>Мектеп аккаунтыңызбен кіріңіз.</p><div className="login-info">Бұл preview нұсқасында Supabase Auth бапталмаған. Нақты аккаунтпен кіру қолжетімсіз. Демо ортаны тіркелусіз көре аласыз.</div><Link className="button button-blue" href="/app">Демо ортаны ашу <Sparkles size={14} /></Link></section></div></main>;
}