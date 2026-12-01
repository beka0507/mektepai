import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_CHILDREN, DEMO_PARENT_MESSAGES, DEMO_PARENT_NOTIFICATIONS, DEMO_PARENT_PROFILE } from "@/lib/demo/parent";
import { DEMO_ACHIEVEMENTS } from "@/lib/demo/student";
import { getStudentAssignments } from "@/services/students/assignments";
import { getStudentAttendance } from "@/services/students/attendance";
import { getStudentGrades } from "@/services/students/grades";
import { getStudentProgress } from "@/services/students/progress";
import { getStudentSchedule } from "@/services/students/schedule";
import { getParentLinkRequests } from "@/services/schools/operations";
import { DEFAULT_SCHOOL_NAME } from "@/config/school";
import type { ParentChild, ParentChildOverview, ParentMessage, ParentNotification, ParentProfile } from "@/types/parent";

export async function getParentProfile(): Promise<{ source: "demo" | "supabase"; profile: ParentProfile }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId || auth.profile?.role !== "PARENT") return { source: "demo", profile: DEMO_PARENT_PROFILE };
  return { source: "supabase", profile: { userId: auth.userId, firstName: auth.profile.firstName, lastName: auth.profile.lastName, email: auth.profile.email, phone: auth.profile.phone } };
}

export async function getParentChildren(targetParentId?: string): Promise<{ source: "demo" | "supabase"; children: ParentChild[] }> {
  const auth = await getAuthState();
  if(auth.configured && (!auth.profile || auth.profile.role!=="PARENT" || (targetParentId && targetParentId!==auth.userId))) return {source:"supabase",children:[]};
  const parentId = targetParentId || auth.userId || "demo-parent";

  const client = await createSupabaseServerClient();
  if (client) {
    const { data, error } = await client
      .from("parent_links")
      .select("student_id, approved_at, status, profiles!parent_links_student_id_fkey(user_id, first_name, last_name)")
      .eq("parent_id", parentId);

    if (!error && data && data.length > 0) {
      type RawLink = {
        student_id: string;
        approved_at: string | null;
        status: string | null;
        profiles: { user_id: string; first_name: string; last_name: string } | null;
      };
      const children: ParentChild[] = (data as unknown as RawLink[]).map((row) => ({
        student: {
          userId: row.student_id,
          firstName: row.profiles?.first_name ?? "Оқушы",
          lastName: row.profiles?.last_name ?? "",
          email: "",
          phone: null,
          birthDate: null,
          schoolName: DEFAULT_SCHOOL_NAME,
          className: null,
        },
        status: (row.status === "APPROVED" || row.status === "REJECTED" ? row.status : row.approved_at ? "APPROVED" : "PENDING") as ParentChild["status"],
        requestedAt: row.approved_at ?? new Date().toISOString(),
      }));
      return { source: "supabase", children };
    }
  }

  if(auth.configured) return {source:"supabase",children:[]};
  const requests = getParentLinkRequests({ parentId });
  if (requests.length > 0) {
    const children: ParentChild[] = requests.map((req) => ({
      student: {
        userId: req.studentId,
        firstName: req.studentName.split(" ")[0] ?? "Оқушы",
        lastName: req.studentName.split(" ").slice(1).join(" ") ?? "",
        email: `${req.studentId}@mektep.kz`,
        phone: null,
        birthDate: null,
        schoolName: DEFAULT_SCHOOL_NAME,
        className: req.className,
      },
      status: req.status,
      requestedAt: req.requestedAt,
    }));
    return { source: "demo", children };
  }

  return { source: "demo", children: DEMO_CHILDREN };
}

export async function getParentChildOverview(id: string, targetParentId?: string): Promise<{ source: "demo" | "supabase"; overview: ParentChildOverview | null }> {
  const { children, source } = await getParentChildren(targetParentId);
  const child = children.find((item) => item.student.userId === id && item.status === "APPROVED");
  if (!child) return { source, overview: null };

  const [scheduleRes, gradesRes, assignmentsRes, attendanceRes, progressRes] = await Promise.all([
    getStudentSchedule(id),
    getStudentGrades(id),
    getStudentAssignments(id),
    getStudentAttendance(id),
    getStudentProgress(id),
  ]);

  const overview: ParentChildOverview = {
    schedule: scheduleRes.lessons,
    grades: gradesRes.grades,
    assignments: assignmentsRes.assignments,
    attendance: attendanceRes.records,
    progress: progressRes.subjects,
    achievements: source==="supabase"?[]:DEMO_ACHIEVEMENTS,
  };

  return { source, overview };
}

export async function getParentNotifications(): Promise<{ source: "demo" | "supabase"; notifications: ParentNotification[] }> {
  const auth = await getAuthState();
  return !auth.configured || !auth.userId || auth.profile?.role !== "PARENT"
    ? { source: "demo", notifications: DEMO_PARENT_NOTIFICATIONS }
    : { source: "supabase", notifications: [] };
}

export async function getParentMessages(): Promise<{ source: "demo" | "supabase"; messages: ParentMessage[] }> {
  const auth = await getAuthState();
  return !auth.configured || !auth.userId || auth.profile?.role !== "PARENT"
    ? { source: "demo", messages: DEMO_PARENT_MESSAGES }
    : { source: "supabase", messages: [] };
}
