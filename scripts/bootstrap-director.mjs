#!/usr/bin/env node

/**
 * MektepAI — Director Initial Bootstrap CLI Script
 * 
 * Usage:
 *   node scripts/bootstrap-director.mjs --email director@mektep.kz --password SecretPassword123 --first "Асқар" --last "Серікұлы" --school "MektepAI мектебі"
 * 
 * Requires:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("\n❌ ҚАТЕ: NEXT_PUBLIC_SUPABASE_URL немесе SUPABASE_SERVICE_ROLE_KEY табылмады.");
  console.error("   Бұл скрипт тек нақты Supabase жобасы мен Service Role кілті болғанда жұмыс істейді.\n");
  process.exit(1);
}

const args = process.argv.slice(2);
function getArg(name, def = "") {
  const idx = args.indexOf(name);
  if (idx >= 0 && args[idx + 1]) return args[idx + 1];
  return def;
}

const email = getArg("--email", process.env.DIRECTOR_EMAIL);
const password = getArg("--password", process.env.DIRECTOR_PASSWORD);
const firstName = getArg("--first", process.env.DIRECTOR_FIRST_NAME);
const lastName = getArg("--last", process.env.DIRECTOR_LAST_NAME);
const schoolName = getArg("--school", process.env.SCHOOL_NAME);

if (!email || !password || !firstName || !lastName || !schoolName) {
  console.error(`
❌ ҚАТЕ: Директор аккаунтын қауіпсіз құру үшін барлық параметрлерді нақты көрсету қажет.
   Жалған немесе дефолтты аккаунттарды production-ға автоматты орнатуға тыйым салынған.

Қолдану үлгісі:
  npm run bootstrap:director -- --email "director@mektep.edu.kz" --password "YourStrongPassword123!" --first "Аты" --last "Тегі" --school "№17 IT-Мектеп"

Немесе орта айнымалылары арқылы:
  DIRECTOR_EMAIL="..." DIRECTOR_PASSWORD="..." DIRECTOR_FIRST_NAME="..." DIRECTOR_LAST_NAME="..." SCHOOL_NAME="..." npm run bootstrap:director
`);
  process.exit(1);
}

if (password.length < 8) {
  console.error("\n❌ ҚАТЕ: Директор құпиясөзі кемінде 8 таңбадан тұруы керек.\n");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function run() {
  console.log(`\n🏫 MektepAI Директор аккаунтын орнату басталуда: [${schoolName}]...`);

  // 1. Ensure school exists
  let { data: school, error: schoolErr } = await supabase
    .from("schools")
    .select("id, name")
    .eq("name", schoolName)
    .maybeSingle();

  if (schoolErr) {
    console.error("❌ Мектепті іздеу кезінде қате орын алды:", schoolErr.message);
    process.exit(1);
  }

  if (!school) {
    const { data: newSchool, error: createSchoolErr } = await supabase
      .from("schools")
      .insert({ name: schoolName })
      .select("id, name")
      .single();

    if (createSchoolErr) {
      console.error("❌ Мектепті құру кезінде қате орын алды:", createSchoolErr.message);
      process.exit(1);
    }
    school = newSchool;
    console.log(`✓ Мектеп жазбасы құрылды: ID = ${school.id}`);
  } else {
    console.log(`✓ Мектеп табылды: ID = ${school.id}`);
  }

  // 2. Create or find user in auth
  let userId;
  const { data: userRes, error: userErr } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: `${firstName} ${lastName}`.trim(),
      role: "DIRECTOR",
    },
  });

  if (userErr) {
    if (userErr.message.includes("already registered") || userErr.status === 422) {
      console.log(`ℹ Пайдаланушы бұрын тіркелген (${email}). ID ізделуде...`);
      const { data: listData, error: listErr } = await supabase.auth.admin.listUsers();
      if (listErr) {
        console.error("❌ Қолданушыларды тізімдеу қатесі:", listErr.message);
        process.exit(1);
      }
      const existing = listData.users.find((u) => u.email === email);
      if (!existing) {
        console.error("❌ Пайдаланушы табылмады.");
        process.exit(1);
      }
      userId = existing.id;

      // Update password
      await supabase.auth.admin.updateUserById(userId, {
        password,
        email_confirm: true,
      });
      console.log(`✓ Қолданыстағы пайдаланушының құпиясөзі жаңартылды.`);
    } else {
      console.error("❌ Auth пайдаланушысын құру қатесі:", userErr.message);
      process.exit(1);
    }
  } else {
    userId = userRes.user.id;
    console.log(`✓ Жаңа Auth пайдаланушысы құрылды: ID = ${userId}`);
  }

  // 3. Upsert profile as DIRECTOR
  const { error: profileErr } = await supabase
    .from("profiles")
    .upsert({
      user_id: userId,
      school_id: school.id,
      role: "DIRECTOR",
      is_active: true,
      onboarding_required: false,
      first_name: firstName,
      last_name: lastName,
      preferred_language: "kk",
    }, { onConflict: "user_id" });

  if (profileErr) {
    console.error("❌ Profile кестесіне DIRECTOR рөлін жазу қатесі:", profileErr.message);
    process.exit(1);
  }

  console.log(`\n🎉 СӘТТІ АЯҚТАЛДЫ!`);
  console.log(`   Email: ${email}`);
  console.log(`   Рөл: DIRECTOR`);
  console.log(`   Мектеп: ${schoolName}`);
  console.log(`   Директор енді /login арқылы жүйеге кіріп, мектепті басқара алады.\n`);
}

run().catch((err) => {
  console.error("Күтпеген қате:", err);
  process.exit(1);
});

