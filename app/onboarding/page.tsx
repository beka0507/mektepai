import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { defaultRouteForRole } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Мектепке қосылу — MektepAI" };
const labels: Record<string,string> = { STUDENT:"Оқушы",TEACHER:"Мұғалім",PARENT:"Ата-ана",DEPUTY:"Завуч",DIRECTOR:"Директор" };
const fieldStyle = { width:"100%",padding:"10px 12px",border:"1px solid var(--border,#ccd8df)",borderRadius:8,background:"var(--card,#fff)",color:"var(--foreground,#23404a)" } as const;
type Snapshot = {
  p: { user_id:string;school_id:string;role:UserRole;first_name:string;last_name:string;is_active:boolean;is_teacher_approved:boolean;onboarding_required:boolean };
  admin:boolean;eligible:boolean;
  req:{requested_role:string;status:string;review_note:string|null}|null;
  schools:{id:string;name:string}[];
  requests:{id:string;requested_role:string;full_name:string;details:string;status:string;submitted_at:string}[];
  children:{user_id:string;first_name:string;last_name:string}[];
  subjects:{id:string;name:string}[];
  classes:{id:string;name:string;academic_year:string;join_code:string|null}[];
};
async function verifiedUser() {
  const client = await createSupabaseServerClient();
  if (!client) redirect("/login");
  const {data:{user},error}=await client.auth.getUser();
  if (error||!user||!user.email_confirmed_at) redirect("/login");
  return {client,user};
}
async function gateway<T>(body:Record<string,unknown>) {
  const {client}=await verifiedUser();
  const {data,error}=await client.functions.invoke<T>("enrollment-gateway",{body});
  if(!error&&data) return {data,code:null};
  let code="BACKEND_UNAVAILABLE";
  try {
    const context=(error as {context?:Response}|null)?.context;
    if(context instanceof Response){
      const response=await context.json();
      if(typeof response?.error==="string") code=response.error;
    }
  }catch{/* never expose raw backend details */}
  console.error("enrollment gateway",body.action,code);
  return {data:null,code};
}
async function submitEnrollment(form:FormData) {
  "use server";
  const result=await gateway({action:"submit",school:String(form.get("school")||""),role:String(form.get("role")||""),name:String(form.get("name")||""),details:String(form.get("details")||"")});
  if(result.code) redirect("/onboarding?error="+(["class","exists"].includes(result.code)?result.code:"submit"));
  redirect("/onboarding");
}
async function review(form:FormData) {
  "use server";
  const result=await gateway({action:"review",request:String(form.get("request")||""),decision:String(form.get("decision")||""),note:String(form.get("note")||""),child:form.get("child")||null,subject:form.get("subject")||null});
  redirect("/onboarding?"+(result.code?"error=review":"done=1"));
}
async function setupSchool(form:FormData) {
  "use server";
  const result=await gateway({action:"setup",kind:String(form.get("kind")||""),name:String(form.get("name")||""),year:String(form.get("year")||"")});
  redirect("/onboarding?"+(result.code?"error=setup":"done=1"));
}
export default async function OnboardingPage({searchParams}:{searchParams:Promise<{error?:string;done?:string}>}) {
  const {user}=await verifiedUser();
  const params=await searchParams;
  const {data:snapshot,code}=await gateway<Snapshot>({action:"load"});
  if(!snapshot) return <main className="login-shell"><section className="login-panel"><h1>{code==="PROFILE_MISSING"?"Аккаунт профилі әлі дайын емес":"Мектеп деректерін жүктеу мүмкін болмады"}</h1><p>Google аккаунтыңыз расталды. Қайта ашып көріңіз.</p><Link className="button button-blue" href="/onboarding">Қайта жүктеу</Link><form action="/api/auth/signout" method="POST"><button className="button button-ghost">Аккаунттан шығу</button></form></section></main>;
  const {p,admin,eligible,req,schools,requests,children,subjects,classes}=snapshot;
  const errors:Record<string,string>={setup:"Сынып немесе пән сақталмады. Мәліметтерді тексеріңіз.",class:"Сынып коды жарамсыз. Мектепті және кодты тексеріңіз.",exists:"Өтінім бұрын берілген.",submit:"Өтінім қабылданбады. Деректерді тексеріңіз.",review:"Шешім сақталмады. Рұқсатты, пәнді немесе оқушыны тексеріңіз."};
  return <main className="demo-page"><div className="login-shell" style={{padding:"32px 16px"}}><section className="login-panel" style={{width:"min(720px,100%)",padding:28}}>
    <Link className="brand" href="/">Mektep<span className="brand-light">AI</span></Link>
    <p style={{fontSize:12,color:"#67818b"}}>1. Аккаунт расталды · 2. Мектеп пен рөл · 3. Мақұлдау</p>
    <h1>{admin?"Мектепке қосылу өтінімдері":"Мектепке қосылу"}</h1><p>{user.email}</p>
    {params.error&&<p role="alert" style={{color:"#b91c1c"}}>{errors[params.error]||errors.submit}</p>}
    {params.done&&<p role="status" style={{color:"#15803d"}}>Шешім сақталды.</p>}
    {admin?<><p>Тек өз мектебіңіздің өтінімдері көрсетіледі. Адамның рөлі мен құжаттарын тексеріп, шешім қабылдаңыз.</p>
      {p.role==="DIRECTOR"&&<details style={{border:"1px solid #d7e2e7",borderRadius:10,padding:16,margin:"16px 0"}}>
        <summary><strong>Мектепті бастапқы баптау: сыныптар мен пәндер</strong></summary>
        <form action={setupSchool} className="auth-form" style={{marginTop:16}}>
          <input type="hidden" name="kind" value="class"/>
          <label>Сынып атауы<input name="name" placeholder="7А" required maxLength={80}/></label>
          <label>Оқу жылы<input name="year" placeholder="2026-2027" pattern="[0-9]{4}-[0-9]{4}" required/></label>
          <button className="button button-blue">Сынып құру және код алу</button>
        </form>
        {classes?.map(c=><p key={c.id}><strong>{c.name} ({c.academic_year})</strong> · Шақыру коды: <code style={{overflowWrap:"anywhere"}}>{c.join_code||"Код жоқ"}</code></p>)}
        <form action={setupSchool} className="auth-form" style={{marginTop:20}}>
          <input type="hidden" name="kind" value="subject"/>
          <label>Пән атауы<input name="name" placeholder="Математика" required maxLength={80}/></label>
          <button className="button button-ghost">Пән қосу</button>
        </form>
        <p>{subjects?.map(t=>t.name).join(", ")||"Пәндер әлі қосылмаған"}</p>
      </details>}
      {!requests?.length&&<p>Қаралатын өтінім жоқ.</p>}
      {requests?.map(r=><form action={review} className="auth-form" key={r.id} style={{border:"1px solid #d7e2e7",borderRadius:10,padding:16,margin:"16px 0"}}>
        <strong>{r.full_name} — {labels[r.requested_role]}</strong><p>{r.details}</p>
        <input type="hidden" name="request" value={r.id}/>
        {r.requested_role==="TEACHER"&&<label>Пән<select style={fieldStyle} name="subject"><option value="">Пәнді таңдаңыз</option>{subjects?.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>}
        {r.requested_role==="PARENT"&&<label>Байланыстырылатын оқушы<select style={fieldStyle} name="child"><option value="">Оқушыны таңдаңыз</option>{children?.map(c=><option key={c.user_id} value={c.user_id}>{c.first_name} {c.last_name}</option>)}</select></label>}
        <label>Ескерту<input name="note" maxLength={240}/></label>
        {p.role==="DIRECTOR"||!["DIRECTOR","DEPUTY"].includes(r.requested_role)?<div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button className="button button-blue" name="decision" value="approve">Мақұлдау</button><button className="button button-ghost" name="decision" value="reject">Қабылдамау</button></div>:<p>Тек директор шеше алады.</p>}
      </form>)}
      <Link href={defaultRouteForRole(p.role as UserRole)}>Кабинетке оралу</Link>
    </>:req?.status==="PENDING"?<div role="status" style={{padding:16,borderRadius:10,background:"#eff6ff",color:"#23404a"}}><h2>Өтінім қаралуда</h2><p>Таңдалған рөл: {labels[req.requested_role]}. Мектеп әкімшісі мақұлдаған соң кабинет ашылады. Егер мектепте әлі директор болмаса, платформаның иесі алдымен директорды бекітуі керек.</p><Link className="button button-ghost" href="/auth/continue">Мәртебені жаңарту және кабинетке өту</Link></div>
      :eligible?<form action={submitEnrollment} className="auth-form">
        {req?.status==="REJECTED"&&<p>Өтінім қабылданбады: {req.review_note||"Мектеп әкімшісіне хабарласыңыз."} Қайта өтінім бере аласыз.</p>}
        <label>Толық аты-жөніңіз<input name="name" defaultValue={p.first_name+" "+p.last_name} minLength={2} maxLength={160} required/></label>
        <label>Мектеп<select name="school" style={fieldStyle} defaultValue={p.school_id} required>{schools?.filter(s=>p.onboarding_required||s.id===p.school_id).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label>Рөл<select name="role" style={fieldStyle} defaultValue="STUDENT">{Object.entries(labels).map(([r,l])=><option key={r} value={r}>{l}</option>)}</select></label>
        <label>Рөлге қажетті мәлімет<input name="details" maxLength={240} required placeholder="Сынып коды / пән / баланың аты-жөні / қызметіңіз"/></label>
        <p style={{fontSize:12}}>Оқушы — сыныптың нақты шақыру кодын енгізеді. Мұғалім — пәнін, ата-ана — баласының аты-жөнін, әкімшілік рөл — қызметін көрсетеді. Завуч пен директор өтінімін қолданыстағы директор қарайды. Егер мектепте директор жоқ болса, алғашқы директорды платформа иесі растайды.</p>
        <button className="button button-blue" type="submit">Өтінім жіберу</button>
      </form>:p.is_active&&(!p.onboarding_required)&&(p.role!=="TEACHER"||p.is_teacher_approved)?<><p>Рөліңіз: {labels[p.role]}. Аккаунт бекітілген.</p><Link className="button button-blue" href={defaultRouteForRole(p.role as UserRole)}>Жеке кабинетке өту</Link></>:<p>Аккаунтқа рұқсат берілмеген. Мектеп әкімшісіне хабарласыңыз.</p>}
    <form action="/api/auth/signout" method="POST" style={{marginTop:20}}><button className="button button-ghost">Шығу</button></form>
  </section></div></main>;
}
