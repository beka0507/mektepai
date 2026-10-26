import { NextResponse } from "next/server";
import { getAuthState } from "@/lib/auth/server";
import { getStudentQuests, listSchoolQuests, updateStudentQuestStatus } from "@/services/school-quests";
import { completeStoredQuest } from "@/services/ecosystem-store";

export async function GET() {
  const auth = await getAuthState();
  const questsResult = await listSchoolQuests();
  const studentQuestsResult = await getStudentQuests(auth.userId ?? "demo-student");

  return NextResponse.json({
    quests: questsResult.quests,
    studentQuests: studentQuestsResult.studentQuests,
    source: questsResult.source,
  });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  let body: { questId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const { questId } = body;
  if (!questId) {
    return NextResponse.json({ error: "QUEST_ID_REQUIRED" }, { status: 400 });
  }

  if (auth.configured && auth.userId) {
    const res = await updateStudentQuestStatus(questId, "COMPLETED");
    if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
    return NextResponse.json({ success: true });
  }

  completeStoredQuest(questId, "demo-student");
  return NextResponse.json({ success: true });
}
