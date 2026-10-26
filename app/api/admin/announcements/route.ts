import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getStoredAnnouncements, saveAnnouncement } from "@/services/academic-store";

const announcementSchema = z.object({
  title: z.string().trim().min(3).max(200),
  body: z.string().trim().min(5).max(3000),
  audience: z.enum(["ALL", "TEACHERS", "STUDENTS", "PARENTS", "CLASS"]).default("ALL"),
  className: z.string().optional(),
  author: z.string().default("Мектеп әкімшілігі"),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const audience = searchParams.get("audience") || undefined;
  const auth = await getAuthState();

  if (auth.configured && auth.userId) {
    const client = await createSupabaseServerClient();
    if (client) {
      let query = client
        .from("school_announcements")
        .select("*")
        .eq("published", true)
        .order("created_at", { ascending: false });

      if (audience && audience !== "ALL") {
        query = query.in("audience", [audience, "ALL"]);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return NextResponse.json({ source: "supabase", announcements: data });
      }
    }
  }

  return NextResponse.json({ source: "demo", announcements: getStoredAnnouncements(audience) });
}

export async function POST(request: Request) {
  const auth = await getAuthState();

  if (auth.configured) {
    if (!auth.userId || !auth.profile || (auth.profile.role !== "DIRECTOR" && auth.profile.role !== "DEPUTY")) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Хабарландыру жариялау тек мектеп әкімшілігіне (директор, орынбасар) рұқсат етілген." } },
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

  const parsed = announcementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Хабарландыру мәліметтерін толық толтырыңыз." } }, { status: 400 });
  }

  const author = auth.profile ? `${auth.profile.firstName} ${auth.profile.lastName} (${auth.profile.role})` : parsed.data.author;

  if (auth.configured && auth.userId && auth.profile) {
    const client = await createSupabaseServerClient();
    if (client) {
      const { data: inserted, error: insertError } = await client
        .from("school_announcements")
        .insert({
          school_id: auth.profile.schoolId,
          created_by: auth.userId,
          title: parsed.data.title,
          body: parsed.data.body,
          audience: parsed.data.audience,
          published: true,
        })
        .select()
        .single();

      if (!insertError && inserted) {
        saveAnnouncement({
          title: parsed.data.title,
          body: parsed.data.body,
          audience: parsed.data.audience,
          className: parsed.data.className,
          author,
        });
        return NextResponse.json({ ok: true, source: "supabase", announcement: inserted });
      }
    }
  }

  const announcement = saveAnnouncement({
    title: parsed.data.title,
    body: parsed.data.body,
    audience: parsed.data.audience,
    className: parsed.data.className,
    author,
  });

  return NextResponse.json({ ok: true, source: "demo", announcement });
}
