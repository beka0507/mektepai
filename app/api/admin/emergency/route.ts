import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getStoredEmergencyAlert, updateEmergencyAlert } from "@/services/academic-store";

const emergencySchema = z.object({
  active: z.boolean(),
  title: z.string().trim().min(2).max(100).optional(),
  message: z.string().trim().min(5).max(1000).optional(),
  severity: z.enum(["IMPORTANT", "CRITICAL"]).optional(),
  location: z.string().trim().max(200).optional(),
  instruction: z.string().trim().max(1000).optional(),
});

export async function GET() {
  const auth = await getAuthState();
  if (auth.configured && auth.userId) {
    const client = await createSupabaseServerClient();
    if (client) {
      const { data, error } = await client
        .from("emergency_alerts")
        .select("*")
        .eq("active", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        return NextResponse.json({
          source: "supabase",
          emergency: {
            active: data.active,
            title: data.title,
            message: data.message,
            severity: data.severity,
            location: data.location || undefined,
            instruction: data.instruction || undefined,
            updatedAt: data.created_at,
          },
        });
      }
    }
  }

  return NextResponse.json({ source: "demo", emergency: getStoredEmergencyAlert() });
}

export async function POST(request: Request) {
  const auth = await getAuthState();

  if (auth.configured) {
    if (!auth.userId || !auth.profile || (auth.profile.role !== "DIRECTOR" && auth.profile.role !== "DEPUTY")) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Төтенше жағдай режимін тек мектеп әкімшілігі (директор, орынбасар) басқара алады." } },
        { status: 403 }
      );
    }
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Сұрау пішімі дұрыс емес." } }, { status: 400 });
  }

  const parsed = emergencySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Төтенше жағдай параметрі дұрыс емес." } }, { status: 400 });
  }

  if (auth.configured && auth.userId && auth.profile) {
    const client = await createSupabaseServerClient();
    if (client) {
      const { data: inserted, error: insertError } = await client
        .from("emergency_alerts")
        .insert({
          school_id: auth.profile.schoolId,
          created_by: auth.userId,
          title: parsed.data.title || "Төтенше жағдай туралы ескерту",
          message: parsed.data.message || "Мектеп ғимаратында сақтық шараларын сақтаңыз.",
          severity: parsed.data.severity || "IMPORTANT",
          location: parsed.data.location || "",
          instruction: parsed.data.instruction || "",
          active: parsed.data.active,
        })
        .select()
        .single();

      if (!insertError && inserted) {
        const updated = updateEmergencyAlert(parsed.data);
        return NextResponse.json({
          ok: true,
          source: "supabase",
          emergency: {
            ...updated,
            active: inserted.active,
            title: inserted.title,
            message: inserted.message,
            severity: inserted.severity,
            location: inserted.location,
            instruction: inserted.instruction,
            updatedAt: inserted.created_at,
          },
        });
      }
    }
  }

  const updated = updateEmergencyAlert(parsed.data);
  return NextResponse.json({ ok: true, source: "demo", emergency: updated });
}
