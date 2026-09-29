import { getAuthState } from "@/lib/auth/server";
import { DEMO_TEACHER_CLASSES, DEMO_MY_CLASS } from "@/lib/demo/teacher";
import type { MyClassData, TeacherClass } from "@/types/teacher";

export async function getTeacherClasses(): Promise<{ source: "demo" | "supabase"; classes: TeacherClass[] }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId || auth.profile?.role !== "TEACHER") return { source: "demo", classes: DEMO_TEACHER_CLASSES };
  return { source: "supabase", classes: DEMO_TEACHER_CLASSES };
}

export async function getTeacherMyClass(): Promise<{ source: "demo" | "supabase"; data: MyClassData | null }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId || auth.profile?.role !== "TEACHER") return { source: "demo", data: DEMO_MY_CLASS };
  return { source: "supabase", data: DEMO_MY_CLASS };
}
