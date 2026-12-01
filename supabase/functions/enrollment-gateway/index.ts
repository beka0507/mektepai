import { createClient } from "npm:@supabase/supabase-js@2.117.2";

const json = (body:unknown,status=200) => new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
const uuid = (v:unknown):v is string => typeof v==="string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const str=(v:unknown)=>typeof v==="string"?v.trim():"";
const roles=["STUDENT","TEACHER","PARENT","DEPUTY","DIRECTOR"];
function defaultKey(name:string,legacy:string) {
  const value=Deno.env.get(name);
  if(value){try{const key=JSON.parse(value).default;if(typeof key==="string"&&key)return key;}catch{/* use legacy key */}}
  return Deno.env.get(legacy)||"";
}
Deno.serve(async(req:Request)=>{
  if(req.method!=="POST") return json({error:"METHOD_NOT_ALLOWED"},405);
  const token=req.headers.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if(!token)return json({error:"UNAUTHORIZED"},401);
  try{
    const url=Deno.env.get("SUPABASE_URL")||"";
    const publicKey=defaultKey("SUPABASE_PUBLISHABLE_KEYS","SUPABASE_ANON_KEY");
    const serviceKey=defaultKey("SUPABASE_SECRET_KEYS","SUPABASE_SERVICE_ROLE_KEY");
    if(!url||!publicKey||!serviceKey)return json({error:"BACKEND_UNAVAILABLE"},503);
    // Verify the caller through Auth. Never trust a caller-supplied user ID, school ID for admin operations, or role.
    const auth=createClient(url,publicKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:{user},error:authError}=await auth.auth.getUser(token);
    if(authError||!user||!user.email_confirmed_at)return json({error:"UNAUTHORIZED"},401);
    const db=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const body=await req.json().catch(()=>null);
    if(!body||typeof body!=="object")return json({error:"INVALID_REQUEST"},400);
    const {data:p,error:profileError}=await db.from("profiles").select("user_id,school_id,role,first_name,last_name,is_active,is_teacher_approved,onboarding_required").eq("user_id",user.id).maybeSingle();
    if(profileError){console.error("enrollment profile read failed",profileError.code);return json({error:"BACKEND_UNAVAILABLE"},503);}
    if(!p)return json({error:"PROFILE_MISSING"},409);
    const admin=p.is_active&&!p.onboarding_required&&["DIRECTOR","DEPUTY"].includes(p.role);
    if(body.action==="load"){
      const [request,schools,membership]=await Promise.all([
        db.from("enrollment_requests").select("requested_role,status,review_note").eq("user_id",user.id).maybeSingle(),
        db.from("schools").select("id,name").order("name"),
        db.from("class_memberships").select("class_id",{count:"exact",head:true}).eq("student_id",user.id),
      ]);
      if(request.error||schools.error||membership.error){console.error("enrollment load failed",request.error?.code,schools.error?.code,membership.error?.code);return json({error:"BACKEND_UNAVAILABLE"},503);}
      const eligible=p.onboarding_required||(p.is_active&&p.role==="STUDENT"&&!membership.count);
      let requests:any[]=[],children:any[]=[],subjects:any[]=[],classes:any[]=[],teachers:any[]=[],teacherClasses:any[]=[],teacherSubjects:any[]=[];
      if(admin){
        const [r,c,s,k,t,tc,ts]=await Promise.all([
          db.from("enrollment_requests").select("id,requested_role,full_name,details,status,submitted_at").eq("school_id",p.school_id).eq("status","PENDING").order("submitted_at"),
          db.from("profiles").select("user_id,first_name,last_name").eq("school_id",p.school_id).eq("role","STUDENT").eq("is_active",true).eq("onboarding_required",false),
          db.from("subjects").select("id,name").eq("school_id",p.school_id).is("archived_at",null),
          db.from("classes").select("id,name,academic_year,join_code").eq("school_id",p.school_id).is("archived_at",null),
          db.from("profiles").select("user_id,first_name,last_name").eq("school_id",p.school_id).eq("role","TEACHER").eq("is_active",true).eq("is_teacher_approved",true).eq("onboarding_required",false),
          db.from("teacher_classes").select("teacher_id,class_id,classes!inner(school_id)").eq("classes.school_id",p.school_id),
          db.from("teacher_subjects").select("teacher_id,subject_id,subjects!inner(school_id)").eq("subjects.school_id",p.school_id),
        ]);
        if(r.error||c.error||s.error||k.error||t.error||tc.error||ts.error)return json({error:"BACKEND_UNAVAILABLE"},503);
        requests=r.data||[];children=c.data||[];subjects=s.data||[];classes=k.data||[];teachers=t.data||[];teacherClasses=tc.data||[];teacherSubjects=ts.data||[];
      }
      return json({p,admin,eligible,req:request.data,schools:eligible?schools.data||[]:[],requests,children,subjects,classes,teachers,teacherClasses,teacherSubjects});
    }
    if(body.action==="submit"){
      const role=str(body.role),name=str(body.name),details=str(body.details);
      if(!uuid(body.school)||!roles.includes(role)||name.length<2||name.length>160||details.length<1||details.length>240)return json({error:"INVALID_REQUEST"},400);
      const {error}=await db.rpc("submit_enrollment",{p_actor:user.id,p_school:body.school,p_role:role,p_name:name,p_details:details});
      if(error){const code=error.message.includes("CLASS_CODE_INVALID")?"class":error.message.includes("REQUEST_EXISTS")?"exists":"submit";return json({error:code},400);}
      return json({ok:true});
    }
    if(body.action==="review"){
      if(!admin||!uuid(body.request)||!["approve","reject"].includes(body.decision))return json({error:"FORBIDDEN"},403);
      const child=body.child?str(body.child):null,subject=body.subject?str(body.subject):null;
      if((child&&!uuid(child))||(subject&&!uuid(subject)))return json({error:"INVALID_REQUEST"},400);
      const {error}=await db.rpc("review_enrollment",{p_actor:user.id,p_request:body.request,p_approve:body.decision==="approve",p_note:str(body.note).slice(0,240),p_child:child,p_subject:subject});
      return error?json({error:"review"},400):json({ok:true});
    }
    if(body.action==="assign_academic"){
      if(!admin||!uuid(body.teacher)||!uuid(body.target)||!["class","subject"].includes(body.kind))return json({error:"FORBIDDEN"},403);
      const {data:teacher,error:te}=await db.from("profiles").select("user_id").eq("user_id",body.teacher).eq("school_id",p.school_id).eq("role","TEACHER").eq("is_active",true).eq("is_teacher_approved",true).eq("onboarding_required",false).maybeSingle();
      const kind=body.kind as "class"|"subject";
      const {data:target,error:ta}=await db.from(kind==="class"?"classes":"subjects").select("id").eq("id",body.target).eq("school_id",p.school_id).is("archived_at",null).maybeSingle();
      if(te||ta)return json({error:"BACKEND_UNAVAILABLE"},503);
      if(!teacher||!target)return json({error:"FORBIDDEN"},403);
      const result=kind==="class"?await db.from("teacher_classes").upsert({teacher_id:teacher.user_id,class_id:target.id},{onConflict:"teacher_id,class_id",ignoreDuplicates:true}):await db.from("teacher_subjects").upsert({teacher_id:teacher.user_id,subject_id:target.id},{onConflict:"teacher_id,subject_id",ignoreDuplicates:true});
      return result.error?json({error:"assign"},400):json({ok:true});
    }
    if(body.action==="setup"){
      if(!admin)return json({error:"FORBIDDEN"},403);
      const name=str(body.name),kind=str(body.kind),year=str(body.year);
      if(name.length<1||name.length>80||!["class","subject"].includes(kind)||(kind==="class"&&!/^\d{4}-\d{4}$/.test(year)))return json({error:"setup"},400);
      const code=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,"0")).join("");
      const result=kind==="class"?await db.from("classes").insert({school_id:p.school_id,name,academic_year:year,join_code:code}):await db.from("subjects").insert({school_id:p.school_id,name});
      return result.error?json({error:"setup"},400):json({ok:true});
    }
    return json({error:"INVALID_REQUEST"},400);
  }catch{console.error("enrollment gateway request failed");return json({error:"BACKEND_UNAVAILABLE"},503);}
});
