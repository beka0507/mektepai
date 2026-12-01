import { NextRequest, NextResponse } from "next/server";
import { getLandingPath } from "@/lib/auth/landing";
export async function GET(request: NextRequest) {
  return NextResponse.redirect(new URL(await getLandingPath(),request.url));
}
