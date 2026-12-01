// Run only from a trusted operator environment with the Supabase service role key.
import { createClient } from "@supabase/supabase-js";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!url||!key) throw new Error("Supabase URL and server-only service key are required.");
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const id=process.argv[2];
if(!id){
  const {data,error}=await db.from("enrollment_requests").select("id,full_name,school_id,details").eq("requested_role","DIRECTOR").eq("status","PENDING");
  if(error) throw error;
  console.table(data);
  console.log("After verifying appointment, rerun with the chosen request ID.");
} else {
  const {data:r,error}=await db.from("enrollment_requests").select("id,user_id,school_id,full_name,requested_role,status").eq("id",id).single();
  if(error||r.requested_role!=="DIRECTOR"||r.status!=="PENDING") throw new Error("Invalid pending director request.");
  const {data:s}=await db.from("schools").select("name").eq("id",r.school_id).single();
  const {data:u,error:authError}=await db.auth.admin.getUserById(r.user_id);
  if(authError||!u.user?.email_confirmed_at) throw new Error("Applicant email has not been verified.");
  console.log("School:",s?.name,"Applicant:",r.full_name,"Verified email:",u.user.email);
  const rl=createInterface({input:stdin,output:stdout});
  const answer=await rl.question("Have you verified the official appointment? Type APPROVE to continue: ");
  rl.close();
  if(answer!=="APPROVE"){console.log("Cancelled.");process.exit(0);}
  const {error:reviewError}=await db.rpc("approve_first_director",{p_request:id});
  if(reviewError) throw reviewError;
  console.log("Approved. The director can sign in using the existing verified account.");
}
