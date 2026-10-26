import { NextResponse } from "next/server";
import { getAuthState } from "@/lib/auth/server";
import { createClub, getSchoolClubs, getStudentClubMemberships, joinClub, leaveClub } from "@/services/clubs";
import { addStoredClub, joinStoredClub, leaveStoredClub } from "@/services/ecosystem-store";

export async function GET() {
  const auth = await getAuthState();
  const clubsResult = await getSchoolClubs();
  const membershipsResult = await getStudentClubMemberships(auth.userId ?? "demo-student");

  return NextResponse.json({
    clubs: clubsResult.clubs,
    memberships: membershipsResult.memberships,
    source: clubsResult.source,
  });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  let body: { action?: string; clubId?: string; name?: string; description?: string; roomId?: string; scheduleText?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const { action, clubId, name, description, roomId, scheduleText } = body;

  if (action === "join" && clubId) {
    if (auth.configured && auth.userId) {
      const res = await joinClub(clubId);
      if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
      return NextResponse.json({ success: true });
    }
    joinStoredClub(clubId, "demo-student");
    return NextResponse.json({ success: true });
  }

  if (action === "leave" && clubId) {
    if (auth.configured && auth.userId) {
      const res = await leaveClub(clubId);
      if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
      return NextResponse.json({ success: true });
    }
    leaveStoredClub(clubId, "demo-student");
    return NextResponse.json({ success: true });
  }

  if (action === "create" && name) {
    if (auth.configured && auth.userId) {
      const res = await createClub({ name, description, roomId, scheduleText });
      if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
      return NextResponse.json({ success: true, clubId: res.clubId });
    }
    const newClub = addStoredClub({
      id: `club-${Date.now()}`,
      schoolId: "school-default",
      name,
      description: description ?? "",
      leaderProfileId: "teacher-default",
      roomId: roomId ?? null,
      scheduleText: scheduleText ?? "Апта сайын",
      capacity: 25,
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return NextResponse.json({ success: true, clubId: newClub.id });
  }

  return NextResponse.json({ error: "UNKNOWN_ACTION" }, { status: 400 });
}

