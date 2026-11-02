import { NextResponse } from "next/server";
import { getAuthState } from "@/lib/auth/server";
import { listIdeas, submitIdea } from "@/services/school-ideas";
import { addStoredIdea } from "@/services/ecosystem-store";
import type { IdeaCategory } from "@/types/ecosystem";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const category = (url.searchParams.get("category") as IdeaCategory) || undefined;
  const result = await listIdeas(category);
  return NextResponse.json({ ideas: result.ideas, source: result.source });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  if (auth.configured && !auth.userId) {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }

  let body: { title?: string; description?: string; category?: IdeaCategory };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const { title, description = "", category = "GENERAL" } = body;
  const trimmedTitle = title?.trim();
  if (!trimmedTitle) {
    return NextResponse.json({ error: "TITLE_REQUIRED" }, { status: 400 });
  }

  if (auth.configured && auth.userId) {
    const res = await submitIdea({ title: trimmedTitle, description: description.trim(), category });
    if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
    return NextResponse.json({ success: true, ideaId: res.ideaId });
  }

  const newIdea = addStoredIdea({
    id: `idea-${Date.now()}`,
    schoolId: "school-default",
    authorProfileId: "demo-student",
    title: trimmedTitle,
    description: description.trim(),
    category,
    status: "IN_REVIEW",
    adminNote: null,
    reviewedBy: null,
    reviewedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json({ success: true, ideaId: newIdea.id });
}
