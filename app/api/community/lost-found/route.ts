import { NextResponse } from "next/server";
import { getAuthState } from "@/lib/auth/server";
import { listLostFoundItems, reportLostFoundItem } from "@/services/lost-found";
import { addStoredLostFoundItem } from "@/services/ecosystem-store";
import type { LostFoundCategory } from "@/types/ecosystem";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const category = (url.searchParams.get("category") as LostFoundCategory) || undefined;
  const result = await listLostFoundItems(category);
  return NextResponse.json({ items: result.items, source: result.source });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  if (auth.configured && !auth.userId) {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }

  let body: { title?: string; description?: string; category?: LostFoundCategory; location?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const { title, description = "", category = "OTHER", location = "" } = body;
  const trimmedTitle = title?.trim();
  const trimmedLocation = location?.trim();
  if (!trimmedTitle || !trimmedLocation) {
    return NextResponse.json({ error: "TITLE_AND_LOCATION_REQUIRED" }, { status: 400 });
  }

  if (auth.configured && auth.userId) {
    const res = await reportLostFoundItem({ title: trimmedTitle, description: description.trim(), category, location: trimmedLocation });
    if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
    return NextResponse.json({ success: true, itemId: res.itemId });
  }

  const newItem = addStoredLostFoundItem({
    id: `lf-${Date.now()}`,
    schoolId: "school-default",
    title: trimmedTitle,
    description: description.trim(),
    category,
    location: trimmedLocation,
    reportedAt: new Date().toISOString(),
    imageUrl: null,
    status: "OPEN",
    reportedBy: "Оқушы",
    moderatedBy: null,
    moderationNote: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json({ success: true, itemId: newItem.id });
}
