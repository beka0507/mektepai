import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { gradeSubmission } from "@/services/academic-store";

const reviewSchema = z.object({
  score: z.number().min(0).max(100),
  feedback: z.string().trim().max(1000).default("Жақсы орындалған"),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await getAuthState();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Сұрау пішімі дұрыс емес." } }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Баға 0-100 аралығында болуы тиіс." } }, { status: 400 });
  }

  const { score, feedback } = parsed.data;

  if (auth.configured) {
    if (!auth.userId || !auth.profile || (auth.profile.role !== "TEACHER" && auth.profile.role !== "DIRECTOR" && auth.profile.role !== "DEPUTY")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Тексеруге тек мұғалімдердің рұқсаты бар." } }, { status: 403 });
    }

    const client = await createSupabaseServerClient();
    if (client) {
      const { data: sub } = await client
        .from("submissions")
        .select("id, student_id, assignment_id, assignments(teacher_id, school_id, subject_id, class_id)")
        .eq("id", id)
        .maybeSingle();

      if (sub) {
        type RawAssignment = { teacher_id?: string; school_id?: string; subject_id?: string; class_id?: string };
        const assignmentRecord: RawAssignment | undefined = Array.isArray(sub.assignments) ? sub.assignments[0] : sub.assignments as unknown as RawAssignment;

        if (auth.profile.role === "TEACHER" && assignmentRecord?.teacher_id && assignmentRecord.teacher_id !== auth.userId) {
          return NextResponse.json({ error: { code: "FORBIDDEN", message: "Бұл тапсырма сізге тиесілі емес." } }, { status: 403 });
        }

        const { data: updatedSub, error: updateError } = await client
          .from("submissions")
          .update({
            score,
            feedback,
            status: "reviewed",
            graded_at: new Date().toISOString(),
            graded_by: auth.userId,
          })
          .eq("id", id)
          .select()
          .single();

        if (updateError) {
          return NextResponse.json({ error: { code: "UPDATE_FAILED", message: "Бағалау сақталмады." } }, { status: 400 });
        }

        if (sub.student_id && assignmentRecord?.school_id) {
          try {
            await client.from("grades").insert({
              school_id: assignmentRecord.school_id,
              assignment_id: sub.assignment_id,
              student_id: sub.student_id,
              teacher_id: auth.userId,
              value: score,
              feedback,
            });
          } catch {
            // Grades sync best effort
          }

          try {
            await client.rpc("create_notification", {
              p_recipient: sub.student_id,
              p_category: "study",
              p_type: "grade_received",
              p_title: "Жаңа баға қойылды",
              p_message: `Тапсырма бағаланды: ${score}/100. Кері байланыс: ${feedback}`,
              p_source_type: "submission",
              p_source_id: id,
              p_priority: "normal",
              p_action_url: "/dashboard/student/assignments",
            });
          } catch {
            // Notification best effort
          }
        }

        gradeSubmission(id, score, feedback);
        return NextResponse.json({ ok: true, source: "supabase", submission: updatedSub });
      }
    }
  }

  const updated = gradeSubmission(id, score, feedback);
  if (!updated) {
    return NextResponse.json({ error: { code: "NOT_FOUND", message: "Жұмыс табылмады." } }, { status: 404 });
  }
  return NextResponse.json({ ok: true, source: "demo", submission: updated });
}
