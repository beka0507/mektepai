import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { getParentLinkRequests, submitParentLinkRequest } from "@/services/schools/operations";

const requestSchema = z.object({
  studentIdentifier: z.string().trim().min(2).max(100),
});

export async function GET() {
  const auth = await getAuthState();
  const parentId = auth.userId || "demo-parent";

  if (auth.configured) {
    if (!auth.userId || !auth.profile || auth.profile.role !== "PARENT") {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Рұқсат жоқ." } }, { status: 403 });
    }
  }

  const requests = getParentLinkRequests({ parentId });
  return NextResponse.json({ requests });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  const parentId = auth.userId || "demo-parent";
  const parentName = auth.profile ? `${auth.profile.firstName} ${auth.profile.lastName}`.trim() : "Гүлнар Омарова";
  const parentEmail = auth.profile?.email || "parent@mektep.kz";

  if (auth.configured) {
    if (!auth.userId || !auth.profile || auth.profile.role !== "PARENT") {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Бұл әрекетке тек ата-аналарға рұқсат етілген." } }, { status: 403 });
    }
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Сұрау пішімі дұрыс емес." } }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Оқушы аты-жөні немесе ID енгізілуі керек." } }, { status: 400 });
  }

  const res = submitParentLinkRequest({
    parentId,
    parentName,
    parentEmail,
    studentIdentifier: parsed.data.studentIdentifier,
  });

  if (!res.success) {
    return NextResponse.json({ error: { code: "REQUEST_FAILED", message: res.message } }, { status: 400 });
  }

  return NextResponse.json({ ok: true, message: res.message, request: res.request });
}
