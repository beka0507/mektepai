"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

function friendlyError(value: string) {
  const msg = value.toLowerCase();
  if (msg.includes("invalid login credentials")) return "Email немесе құпиясөз дұрыс емес. Google арқылы кіріп көріңіз.";
  if (msg.includes("email not confirmed")) return "Поштаңыз әлі расталмаған. Осы email-ге тиесілі Google аккаунтымен кіріңіз.";
  if (msg.includes("rate limit")) return "Сұрау саны шектен асты. Кейінірек қайталаңыз.";
  return "Авторизация аяқталмады. Қайталап көріңіз немесе мектеп әкімшісіне хабарласыңыз.";
}
export function AuthForm({mode="login"}:{nextPath?:string;mode?:"login"|"signup"|"recovery"}) {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [loading,setLoading]=useState(false);
  const [message,setMessage]=useState("");
  const [success,setSuccess]=useState(false);
  async function google() {
    setMessage("");setSuccess(false);setLoading(true);
    try {
      const client=createSupabaseBrowserClient();
      if(!client) throw new Error("unavailable");
      const {error}=await client.auth.signInWithOAuth({provider:"google",options:{redirectTo:new URL("/auth/callback",window.location.origin).toString(),queryParams:{prompt:"select_account"}}});
      if(error){setMessage(friendlyError(error.message));setLoading(false);}
    } catch {setMessage("Google қызметі қолжетімсіз. Қайталап көріңіз.");setLoading(false);}
  }
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(mode==="signup") return;
    setMessage("");setSuccess(false);setLoading(true);
    try {
      const client=createSupabaseBrowserClient();
      if(!client) throw new Error("unavailable");
      if(mode==="recovery"){
        const {error}=await client.auth.resetPasswordForEmail(email.trim(),{redirectTo:new URL("/reset-password",window.location.origin).toString()});
        if(error){setMessage(friendlyError(error.message));return;}
        setSuccess(true);setMessage("Егер аккаунт бар болса, қалпына келтіру сұрауы қабылданды. Хат келмесе, Google аккаунтымен кіріңіз немесе әкімшіге хабарласыңыз.");
      } else {
        const {error}=await client.auth.signInWithPassword({email:email.trim(),password});
        if(error){setMessage(friendlyError(error.message));return;}
        window.location.assign("/auth/continue");
      }
    } catch {setMessage("Қызметпен байланыс үзілді. Қайталап көріңіз.");} finally {setLoading(false);}
  }
  return <div className="auth-form">
    {mode!=="recovery"&&<>
      <button type="button" className="button button-blue" disabled={loading} onClick={()=>void google()} style={{width:"100%",minHeight:50,display:"flex",alignItems:"center",justifyContent:"center",gap:12}}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48" style={{background:"white",borderRadius:4,padding:2}}><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.47-4.76 7.18l7.73 6C44.42 38.03 46.98 31.87 46.98 24.55z"/><path fill="#FBBC05" d="M10.53 28.59a14.41 14.41 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
        {loading?"Google ашылуда…":"Google арқылы жалғастыру"}
      </button>
      <p style={{fontSize:13,lineHeight:1.6}}>Бөлек растау хаты қажет емес. Алғашқы кіргенде мектеп пен рөлді таңдаңыз.</p>
    </>}
    {mode==="signup"?<p style={{fontSize:12,lineHeight:1.7}}>Email арқылы жаңа тіркелу пошта қызметі қосылғанша уақытша қолжетімсіз. Бұрынғы аккаунтыңыз болса, <Link href="/login">жүйеге кіріңіз</Link>.</p>:<details open={mode==="recovery"||undefined} style={{border:"1px solid var(--border,#dce4e1)",borderRadius:10,padding:14}}>
      <summary style={{fontSize:13,cursor:"pointer",fontWeight:600}}>{mode==="recovery"?"Құпиясөзді қалпына келтіру":"Бұрынғы аккаунтпен Email арқылы кіру"}</summary>
      <form className="auth-form" onSubmit={submit} style={{marginTop:16}}>
        <label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
        {mode!=="recovery"&&<label>Құпиясөз<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>}
        <button className="button button-ghost" type="submit" disabled={loading}>{mode==="recovery"?"Қалпына келтіру сұрауы":"Email арқылы кіру"}</button>
        {mode==="recovery"?<p style={{fontSize:12}}>Пошта жіберу қызметінің шектеулері бар. Gmail иелері Google арқылы кіре алады.</p>:<Link href="/forgot-password" style={{fontSize:12}}>Құпиясөзді ұмыттыңыз ба?</Link>}
      </form>
    </details>}
    {message&&<p role="status" style={{fontSize:13,color:success?"#15803d":"#b91c1c",lineHeight:1.6}}>{message}</p>}
    <p style={{fontSize:11,lineHeight:1.6}}><Link href="/privacy">Құпиялық саясаты</Link> · <Link href="/terms">Пайдалану шарттары</Link></p>
  </div>;
}
