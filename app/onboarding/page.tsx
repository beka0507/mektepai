import Link from "next/link";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { defaultRouteForRole } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Мектепке қосылу — MektepAI" };
const labels: Record<string,string> = { STUDENT:"Оқушы",TEACHER:"Мұғалім",PARENT:"Ата-ана",DEPUTY:"Завуч",DIRECTOR:"Директор" };
const fieldStyle = { width:"100%",padding:"10px 12px",border:"1px solid var(--border,#ccd8df)",borderRadius:8,background:"var(--card,#fff)",color:"var(--foreground,#23404a)" } as const;
async function verifiedUser() {
  const client = await createSupabaseServerClient();
  const user = client ? (await client.auth.getUser()).data.user : null;
  if (!user || !user.email_confirmed_at) redirect("/login");
  return user;
}
async function submitEnrollment(form: FormData) {
  "use server";
  const user = await verifiedUser();
  const { error } = await createServiceClient().rpc("submit_enrollment", {
    p_actor:user.id,p_school:String(form.get("school")||""),p_role:String(form.get("role")||""),
    p_name:String(form.get("name")||""),p_details:String(form.get("details")||"")
  });
  if (error) redirect("/onboarding?error="+encodeURIComponent(error.message.includes("CLASS_CODE_INVALID")?"class":error.message.includes("REQUEST_EXISTS")?"exists":"submit"));
  redirect("/onboarding");
}
async function review(form: FormData) {
  "use server";
  const user = await verifiedUser();
  const { error } = await createServiceClient().rpc("review_enrollment",{
    p_actor:user.id,p_request:String(form.get("request")||""),p_approve:form.get("decision")==="approve",
    p_note:String(form.get("note")||""),p_child:form.get("child")||null,p_subject:form.get("subject")||null
  });
  redirect("/onboarding?"+(error?"error=review":"done=1"));
}
async function setupSchool(form:FormData) {
  "use server";
  const user=await verifiedUser();
  const db=createServiceClient();
  const {data:admin}=await db.from("profiles").select("school_id,role,is_active,onboarding_required").eq("user_id",user.id).maybeSingle();
  if(!admin?.is_active||admin.onboarding_required||admin.role!=="DIRECTOR") redirect("/onboarding?error=setup");
  const name=String(form.get("name")||"").trim();
  const kind=String(form.get("kind")||"");
  const year=String(form.get("year")||"").trim();
  if(name.length<1||name.length>80||!["class","subject"].includes(kind)||(kind==="class"&&!/^\\d{4}-\\d{4}$/.test(year))) redirect("/onboarding?error=setup");
  const result=kind==="class"?await db.from("classes").insert({school_id:admin.school_id,name,academic_year:year,join_code:randomBytes(12).toString("hex")}):await db.from("subjects").insert({school_id:admin.school_id,name});
  redirect("/onboarding?"+(result.error?"error=setup":"done=1"));
}
export default async function OnboardingPage({searchParams}:{searchParams:Promise<{error?:string;done?:string}>}) {
  const user = await verifiedUser();
  const db = createServiceClient();
  const params=await searchParams;
  const {data:p,error:profileError}=await db.from("profiles").select("user_id,school_id,role,first_name,last_name,is_active,is_teacher_approved,onboarding_required").eq("user_id",user.id).maybeSingle();
  if(profileError||!p) return <main className="login-shell"><section className="login-panel"><h1>Профиль табылмады</h1><p>Әкімшіге хабарласыңыз.</p><Link href="/login">Кіруге оралу</Link></section></main>;
  const admin=p.is_active&&!p.onboarding_required&&["DIRECTOR","DEPUTY"].includes(p.role);
  const {data:req,error:requestError}=await db.from("enrollment_requests").select("*").eq("user_id",user.id).maybeSingle();
  const {data:schools,error:schoolError}=await db.from("schools").select("id,name").order("name");
  const {count:membership,error:membershipError}=await db.from("class_memberships").select("class_id",{count:"exact",head:true}).eq("student_id",user.id);
  const eligible=p.onboarding_required||(p.is_active&&p.role==="STUDENT"&&!membershipError&&!membership);
  const {data:requests,error:reviewListError}=admin?await db.from("enrollment_requests").select("id,requested_role,full_name,details,status,submitted_at").eq("school_id",p.school_id).eq("status","PENDING").order("submitted_at"):{data:[],error:null};
  const {data:children}=admin?await db.from("profiles").select("user_id,first_name,last_name").eq("school_id",p.school_id).eq("role","STUDENT").eq("is_active",true).eq("onboarding_required",false):{data:[]};
  const {data:subjects}=admin?await db.from("subjects").select("id,name").eq("school_id",p.school_id).is("archived_at",null):{data:[]};
  const {data:classes}=admin?await db.from("classes").select("id,name,academic_year,join_code").eq("school_id",p.school_id).is("archived_at",null):{data:[]};
  const errors:Record<string,string>={setup:"Сынып немесе пән сақталмады. Мәліметтерді тексеріңіз.",class:"Сынып коды жарамсыз. Мектепті және кодты тексеріңіз.",exists:"Өтінім бұрын берілген.",submit:"Өтінім қабылданбады. Деректерді тексеріңіз.",review:"Шешім сақталмады. Рұқсатты, пәнді немесе оқушыны тексеріңіз."};
  if(requestError||schoolError||membershipError||reviewListError) return <main className="login-shell"><section className="login-panel"><h1>Мектеп деректерін жүктеу мүмкін болмады</h1><p>Қайта ашып көріңіз. Мәселе қайталанса, әкімшіге хабарласыңыз.</p><Link href="/onboarding">Қайта жүктеу</Link></section></main>;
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
