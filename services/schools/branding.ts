import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEFAULT_SCHOOL_NAME } from "@/config/school";

export { DEFAULT_SCHOOL_NAME };

/**
 * Resolves the display name of the current or specified school.
 * Never relies on hardcoded string: pulls from database `schools` table
 * or defaults to configured environment variable.
 */
export async function getSchoolName(schoolId?: string | null): Promise<string> {
  const targetSchoolId = schoolId ?? (await getAuthState()).profile?.schoolId;
  if (!targetSchoolId) return DEFAULT_SCHOOL_NAME;

  const client = await createSupabaseServerClient();
  if (!client) return DEFAULT_SCHOOL_NAME;

  try {
    const { data } = await client
      .from("schools")
      .select("name")
      .eq("id", targetSchoolId)
      .maybeSingle();

    return data?.name || DEFAULT_SCHOOL_NAME;
  } catch {
    return DEFAULT_SCHOOL_NAME;
  }
}
