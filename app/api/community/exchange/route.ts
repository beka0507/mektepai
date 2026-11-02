import { NextResponse } from "next/server";
import { getAuthState } from "@/lib/auth/server";
import { createExchangeItem, listExchangeItems } from "@/services/school-exchange";
import { addStoredExchangeItem } from "@/services/ecosystem-store";
import type { ExchangeCategory, ExchangeCondition, ExchangeType } from "@/types/ecosystem";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const category = (url.searchParams.get("category") as ExchangeCategory) || undefined;
  const result = await listExchangeItems(category);
  return NextResponse.json({ items: result.items, source: result.source });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  if (auth.configured && !auth.userId) {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }

  let body: {
    title?: string;
    description?: string;
    category?: ExchangeCategory;
    condition?: ExchangeCondition;
    exchangeType?: ExchangeType;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const {
    title,
    description = "",
    category = "BOOKS",
    condition = "GOOD",
    exchangeType = "GIVE_AWAY",
  } = body;

  const trimmedTitle = title?.trim();
  if (!trimmedTitle) {
    return NextResponse.json({ error: "TITLE_REQUIRED" }, { status: 400 });
  }

  if (auth.configured && auth.userId) {
    const res = await createExchangeItem({ title: trimmedTitle, description: description.trim(), category, condition, exchangeType });
    if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
    return NextResponse.json({ success: true, itemId: res.itemId });
  }

  const newItem = addStoredExchangeItem({
    id: `ex-${Date.now()}`,
    schoolId: "school-default",
    ownerProfileId: "demo-student",
    title: trimmedTitle,
    description: description.trim(),
    category,
    condition,
    exchangeType,
    status: "ACTIVE",
    imageUrl: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json({ success: true, itemId: newItem.id });
}
