import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { reviewParentLinkRequest } from "@/services/schools/operations";

const reviewSchema = z.object({
  requestId: z.string().min(1),
  decision: z.enum(["APPROVED", "REJECTED"]),
});

export async function POST(request: Request) {
  const auth = await getAuthState();
  const reviewerId = auth.userId || "demo-teacher";

  if (auth.configured) {
    if (!auth.userId || !auth.profile || (auth.profile.role !== "TEACHER" && auth.profile.role !== "DIRECTOR" && auth.profile.role !== "DEPUTY")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Рұқсат жоқ." } }, { status: 403 });
    }
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Сұрау пішімі дұрыс емес." } }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Мәліметтер қате." } }, { status: 400 });
  }

  const res = reviewParentLinkRequest(parsed.data.requestId, reviewerId, parsed.data.decision);
  if (!res.success) {
    return NextResponse.json({ error: { code: "REVIEW_FAILED", message: res.message } }, { status: 400 });
  }

  return NextResponse.json({ ok: true, message: res.message, request: res.request });
}
