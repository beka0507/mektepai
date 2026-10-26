import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AnonymousQuestion, QuestionVisibility } from "@/types/ecosystem";
import { getStoredQuestions } from "@/services/ecosystem-store";

export async function listPublicQuestions(): Promise<{
  questions: Omit<AnonymousQuestion, "submittedBy">[];
  source: "supabase" | "demo";
}> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile) {
    return { questions: getStoredQuestions(), source: "demo" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { questions: [], source: "demo" };

  const { data, error } = await client
    .from("anonymous_questions")
    .select("id, school_id, question, status, answer, answered_by, answered_at, visibility, created_at, updated_at")
    .eq("school_id", auth.profile.schoolId)
    .eq("visibility", "PUBLIC")
    .eq("status", "ANSWERED")
    .order("answered_at", { ascending: false });

  if (error || !data) return { questions: [], source: "supabase" };

  return {
    source: "supabase",
    questions: data.map((q) => ({
      id: q.id,
      schoolId: q.school_id,
      submittedBy: null, // Always masked in public list
      question: q.question,
      status: q.status,
      answer: q.answer,
      answeredBy: q.answered_by,
      answeredAt: q.answered_at,
      visibility: q.visibility,
      createdAt: q.created_at,
      updatedAt: q.updated_at,
    })),
  };
}

export async function listAdminQuestions(): Promise<{
  questions: AnonymousQuestion[];
  source: "supabase" | "demo";
}> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile) {
    return { questions: [], source: "demo" };
  }

  if (!["DEPUTY", "DIRECTOR"].includes(auth.profile.role)) {
    return { questions: [], source: "supabase" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { questions: [], source: "demo" };

  const { data, error } = await client
    .from("anonymous_questions")
    .select("*")
    .eq("school_id", auth.profile.schoolId)
    .order("created_at", { ascending: false });

  if (error || !data) return { questions: [], source: "supabase" };

  return {
    source: "supabase",
    questions: data.map((q) => ({
      id: q.id,
      schoolId: q.school_id,
      submittedBy: q.submitted_by,
      question: q.question,
      status: q.status,
      answer: q.answer,
      answeredBy: q.answered_by,
      answeredAt: q.answered_at,
      visibility: q.visibility,
      createdAt: q.created_at,
      updatedAt: q.updated_at,
    })),
  };
}

export async function submitQuestion(questionText: string): Promise<{ success: boolean; questionId?: string; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  if (!questionText || questionText.trim().length === 0) {
    return { success: false, error: "QUESTION_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { data, error } = await client
    .from("anonymous_questions")
    .insert({
      school_id: auth.profile.schoolId,
      submitted_by: auth.userId, // Stored safely for internal traceability
      question: questionText.trim(),
      status: "NEW",
      visibility: "PRIVATE",
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, questionId: data.id };
}

export async function answerQuestion(
  questionId: string,
  answerText: string,
  visibility: QuestionVisibility = "PUBLIC"
): Promise<{ success: boolean; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  if (!["DEPUTY", "DIRECTOR"].includes(auth.profile.role)) {
    return { success: false, error: "ADMIN_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { error } = await client
    .from("anonymous_questions")
    .update({
      answer: answerText.trim(),
      answered_by: auth.userId,
      answered_at: new Date().toISOString(),
      status: "ANSWERED",
      visibility,
      updated_at: new Date().toISOString(),
    })
    .eq("id", questionId)
    .eq("school_id", auth.profile.schoolId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

