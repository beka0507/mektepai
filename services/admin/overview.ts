import { getAuthState } from "@/lib/auth/server";
import { demoAdminOverview } from "@/lib/demo/admin";
import type { AdminOverview, AdminRole } from "@/types/admin";

export async function getAdminOverview(role: AdminRole): Promise<{ source: "demo" | "supabase"; data: AdminOverview }> {
  const auth = await getAuthState();
  const base = demoAdminOverview(role);
  if (!auth.configured || !auth.userId || auth.profile?.role !== role) {
    return { source: "demo", data: base };
  }
  return {
    source: "supabase",
    data: {
      ...base,
      profile: {
        userId: auth.userId,
        firstName: auth.profile.firstName || base.profile.firstName,
        lastName: auth.profile.lastName || base.profile.lastName,
        role,
        email: auth.profile.email || base.profile.email,
      },
    },
  };
}
