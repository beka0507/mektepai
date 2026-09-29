import { getAuthState } from "@/lib/auth/server";
import { demoAdminOverview } from "@/lib/demo/admin";
import type { AdminOverview, AdminRole } from "@/types/admin";

export async function getAdminOverview(role: AdminRole): Promise<{ source: "demo" | "supabase"; data: AdminOverview }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId || auth.profile?.role !== role) return { source: "demo", data: demoAdminOverview(role) };
  return { source: "supabase", data: demoAdminOverview(role) };
}
