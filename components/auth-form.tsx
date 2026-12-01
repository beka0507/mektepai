"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

function friendlyError(value:string) {
  const msg=value.toLowerCase();
  if(msg.includes("invalid login credentials")) return "Email немесе құпиясөз дұрыс емес. Google арқылы кіріп көріңіз.";
  if(msg.includes("email not confirmed")) return "Алдымен поштаңыздағы растау сілтемесін ашыңыз.";
  if(msg.includes("rate limit")||msg.includes("too many requests")) return "Сұрау саны шектен асты. Кейінірек қайталаңыз.";
  if(msg.includes("password")) return "Құпиясөз талаптарын тексеріңіз.";
  return "Авторизация аяқталмады. Қайталап көріңіз.";
}

export function AuthForm({mode="login"}:{nextPath?:string;mode?:"login"|"signup"|"recovery"}) {
  const [currentMode,setMode]=useState(mode);
  const [email,setEmail]=useState("");
  const [name,setName]=useState("");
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
    } catch {setMessage("Google қызметі қолжетімсіз.");setLoading(false);}
  }
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setMessage("");setSuccess(false);setLoading(true);
    try {
      const client=createSupabaseBrowserClient();
      if(!client) throw new Error("unavailable");
      const address=email.trim();
      if(currentMode==="signup"){
        const {data,error}=await client.auth.signUp({email:address,password,options:{data:{full_name:name.trim()},emailRedirectTo:new URL("/auth/callback",window.location.origin).toString()}});
        if(error){setMessage(friendlyError(error.message));return;}
        if(data.session){window.location.assign("/auth/continue");return;}
        setSuccess(true);
        setMessage("Жаңа аккаунт болса, поштаңыздағы растау сілтемесін ашыңыз. Бұрын тіркелген болсаңыз, Google немесе Email арқылы кіріңіз. Мектеп пен рөлді кіргеннен кейін таңдайсыз.");
      } else if(currentMode==="recovery"){
        const {error}=await client.auth.resetPasswordForEmail(address,{redirectTo:new URL("/reset-password",window.location.origin).toString()});
        if(error){setMessage(friendlyError(error.message));return;}
        setSuccess(true);setMessage("Егер аккаунт бар болса, қалпына келтіру хаты жіберіледі.");
      } else {
        const {error}=await client.auth.signInWithPassword({email:address,password});
        if(error){setMessage(friendlyError(error.message));return;}
        window.location.assign("/auth/continue");
      }
    } catch {setMessage("Қызметпен байланыс үзілді. Қайталап көріңіз.");} finally {setLoading(false);}
  }
  return <form className="auth-form" onSubmit={submit}>
    {currentMode!=="recovery"&&<>
      <button type="button" className="button button-ghost" disabled={loading} onClick={()=>void google()} style={{width:"100%",minHeight:46,display:"flex",alignItems:"center",justifyContent:"center",gap:10}}><span aria-hidden="true" style={{fontWeight:700,color:"#4285F4",fontSize:20}}>G</span> Google арқылы {currentMode==="signup"?"тіркелу":"кіру"}</button>
      <p style={{textAlign:"center",fontSize:12,color:"#67818b",margin:"10px 0"}}>немесе Email арқылы</p>
    </>}
    {currentMode==="signup"&&<label>Толық аты-жөніңіз<input autoComplete="name" required minLength={2} maxLength={160} value={name} onChange={e=>setName(e.target.value)}/></label>}
    <label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
    {currentMode!=="recovery"&&<label>Құпиясөз<input type="password" autoComplete={currentMode==="signup"?"new-password":"current-password"} required minLength={currentMode==="signup"?8:1} value={password} onChange={e=>setPassword(e.target.value)}/></label>}
    {currentMode==="login"&&<button type="button" onClick={()=>{setMode("recovery");setMessage("");}} style={{background:"none",border:0,color:"#246b78",textDecoration:"underline",cursor:"pointer",fontSize:12}}>Құпиясөзді ұмыттыңыз ба?</button>}
    {currentMode==="recovery"&&<button type="button" onClick={()=>{setMode("login");setMessage("");}}>Кіруге оралу</button>}
    <button className="button button-blue" type="submit" disabled={loading} style={{width:"100%",minHeight:44}}>{loading?"Орындалуда…":currentMode==="signup"?"Аккаунт құру":currentMode==="login"?"Кіру":"Қалпына келтіру хатын жіберу"}</button>
    {currentMode==="signup"&&<p style={{fontSize:12}}>Келесі қадамда мектеп пен рөлді таңдайсыз. <Link href="/privacy">Құпиялық саясаты</Link> · <Link href="/terms">Пайдалану шарттары</Link></p>}
    {message&&<p role="status" style={{fontSize:12,color:success?"#15803d":"#b91c1c",lineHeight:1.6}}>{message}</p>}
  </form>;
}
