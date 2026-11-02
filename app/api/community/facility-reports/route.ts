import { NextResponse } from "next/server";
import { getAuthState } from "@/lib/auth/server";
import { listFacilityReports, submitFacilityReport } from "@/services/facility-reports";
import { addStoredFacilityReport } from "@/services/ecosystem-store";
import type { FacilityCategory, FacilityPriority } from "@/types/ecosystem";

export async function GET() {
  const result = await listFacilityReports();
  return NextResponse.json({ reports: result.reports, source: result.source });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  if (auth.configured && !auth.userId) {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }

  let body: {
    title?: string;
    description?: string;
    category?: FacilityCategory;
    priority?: FacilityPriority;
    roomId?: string | null;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const { title, description = "", category = "OTHER", priority = "MEDIUM", roomId = null } = body;
  const trimmedTitle = title?.trim();
  if (!trimmedTitle) {
    return NextResponse.json({ error: "TITLE_REQUIRED" }, { status: 400 });
  }

  if (auth.configured && auth.userId) {
    const res = await submitFacilityReport({ title: trimmedTitle, description: description.trim(), category, priority, roomId });
    if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
    return NextResponse.json({ success: true, reportId: res.reportId });
  }

  const newReport = addStoredFacilityReport({
    id: `fr-${Date.now()}`,
    schoolId: "school-default",
    reporterProfileId: "demo-user",
    roomId: roomId?.trim() || null,
    title: trimmedTitle,
    description: description.trim(),
    category,
    priority,
    status: "OPEN",
    assignedTo: null,
    resolutionNote: null,
    resolvedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json({ success: true, reportId: newReport.id });
}
