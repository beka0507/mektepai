import { NextResponse } from "next/server";
import { getAuthState } from "@/lib/auth/server";
import { listPublicQuestions, submitQuestion } from "@/services/anonymous-questions";
import { addStoredQuestion } from "@/services/ecosystem-store";

export async function GET() {
  const result = await listPublicQuestions();
  return NextResponse.json({ questions: result.questions, source: result.source });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  if (auth.configured && !auth.userId) {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }

  let body: { question?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const trimmedQuestion = body.question?.trim();
  if (!trimmedQuestion) {
    return NextResponse.json({ error: "QUESTION_REQUIRED" }, { status: 400 });
  }

  if (auth.configured && auth.userId) {
    const res = await submitQuestion(trimmedQuestion);
    if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
    return NextResponse.json({ success: true, questionId: res.questionId });
  }

  const newQuestion = addStoredQuestion({
    id: `q-${Date.now()}`,
    schoolId: "school-default",
    submittedBy: null,
    question: trimmedQuestion,
    status: "IN_REVIEW",
    answer: null,
    answeredBy: null,
    answeredAt: null,
    visibility: "PUBLIC",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json({ success: true, questionId: newQuestion.id });
}
