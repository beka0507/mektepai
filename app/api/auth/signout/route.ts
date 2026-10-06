import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const client = await createSupabaseServerClient();
  if (client) {
    await client.auth.signOut();
  }
  const redirectUrl = new URL("/login", request.url);
  return NextResponse.redirect(redirectUrl, { status: 303 });
}

export async function GET(request: Request) {
  const client = await createSupabaseServerClient();
  if (client) {
    await client.auth.signOut();
  }
  const redirectUrl = new URL("/login", request.url);
  return NextResponse.redirect(redirectUrl);
}
