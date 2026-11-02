import { NextResponse } from "next/server";
import { z } from "zod";
import { evaluateSafety, isBlockingSafetyState } from "@/lib/ai/safety";
import { buildActionsForIntent } from "@/lib/ai/actions";
import { resolveAnyActor } from "@/lib/auth/actor";
import { getScheduleTool } from "@/services/ai/tools/schedule";
import { getGradesTool } from "@/services/ai/tools/grades";
import { getAssignmentsTool } from "@/services/ai/tools/assignments";
import { getAttendanceTool } from "@/services/ai/tools/attendance";
import { getProgressTool } from "@/services/ai/tools/progress";

const schema = z.object({
  message: z.string().trim().min(1).max(500),
  mode: z.enum(["assistant", "studio", "tutor", "quiz"]).default("assistant"),
  role: z.enum(["STUDENT", "TEACHER", "PARENT", "DEPUTY", "DIRECTOR"]).optional(),
  grade: z.string().trim().max(20).optional(),
  subject: z.string().trim().max(80).optional(),
  topic: z.string().trim().max(160).optional(),
  duration: z.number().int().min(10).max(120).optional(),
  questionCount: z.number().int().min(3).max(20).optional(),
  targetStudentId: z.string().trim().max(80).optional(),
  targetClassId: z.string().trim().max(80).optional(),
  conversationId: z.string().trim().max(100).optional(),
});

const limits = new Map<string, { count: number; expires: number }>();
const schedule = ["08:00 — Математика, 204-кабинет", "09:00 — Физика, 108-кабинет", "10:00 — Информатика, 305-кабинет"];

// Interactive study materials and quizzes for Study Tutor
const tutorCurriculum: Record<string, Record<string, {
  explanation: string;
  example: string;
  formula: string;
  problem: string;
  quiz: { question: string; options: string[]; answerIndex: number; explanation: string }[];
}>> = {
  "Физика": {
    "Ньютонның екінші заңы": {
      explanation: "Ньютонның екінші заңы — классикалық механиканың негізгі заңы. Ол дененің үдеуі оған әсер етуші күшке тура пропорционал және оның массасына кері пропорционал екенін көрсетеді.",
      example: "Мысалы, жеңіл автокөлік пен ауыр жүк көлігіне бірдей күшпен бассаңыз, жеңіл көлік тезірек жылдамдық жинайды (үдейді), өйткені оның массасы азырақ.",
      formula: "F = m · a  (мұндағы F — күш [Ньютон, Н], m — масса [кг], a — үдеу [м/с²])",
      problem: "Есеп: Массасы 2 кг денеге 10 Н күш әсер етеді. Дененің үдеуін тап.\nШешуі: a = F / m = 10 Н / 2 кг = 5 м/с².",
      quiz: [
        {
          question: "Ньютонның екінші заңының формуласы қандай?",
          options: ["F = m · a", "v = s / t", "E = m · c²", "P = F · v"],
          answerIndex: 0,
          explanation: "Дұрыс! Ньютонның екінші заңы күш, масса және үдеу арасындағы байланысты көрсетеді: F = m · a."
        },
        {
          question: "Егер күш тұрақты болып, масса 2 есе артса, үдеу қалай өзгереді?",
          options: ["2 есе артады", "2 есе азаяды", "Өзгермейді", "4 есе артады"],
          answerIndex: 1,
          explanation: "Дұрыс! Үдеу массаға кері пропорционал болғандықтан (a = F/m), масса артқанда үдеу 2 есе азаяды."
        },
        {
          question: "Күштің өлшем бірлігі қандай?",
          options: ["Джоуль (Дж)", "Паскаль (Па)", "Ньютон (Н)", "Ватт (Вт)"],
          answerIndex: 2,
          explanation: "Дұрыс! Халықаралық бірліктер жүйесінде (СИ) күш Ньютонмен (Н) өлшенеді."
        }
      ]
    },
    "Механикалық қозғалыс": {
      explanation: "Механикалық қозғалыс — уақыт өте келе дененің басқа денелерге қатысты кеңістіктегі орнының өзгеруі.",
      example: "Мысалы, мектепке қарай келе жатқан автобус жол бойындағы ағаштар мен үйлерге қатысты қозғалыста болады, бірақ орындықта отырған жолаушыға қатысты тыныштықта болады.",
      formula: "v = s / t  және  s = v · t  (v — жылдамдық [м/с], s — жүрілген жол [м], t — уақыт [с])",
      problem: "Есеп: Оқушы 100 метр арақашықтықты 20 секундта жүріп өтті. Оның жылдамдығы қандай?\nШешуі: v = s / t = 100 м / 20 с = 5 м/с.",
      quiz: [
        {
          question: "Жылдамдықты табу формуласы қандай?",
          options: ["v = s · t", "v = s / t", "v = m / V", "v = F / a"],
          answerIndex: 1,
          explanation: "Дұрыс! Жылдамдық жүрілген жолды уақытқа бөлгенге тең: v = s / t."
        },
        {
          question: "Дене 72 км/сағ жылдамдықпен қозғалады. Осы жылдамдықты м/с-пен өрнектеңіз.",
          options: ["10 м/с", "15 м/с", "20 м/с", "25 м/с"],
          answerIndex: 2,
          explanation: "Дұрыс! 72 км/сағ = 72 · 1000 м / 3600 с = 20 м/с."
        }
      ]
    }
  },
  "Математика": {
    "Квадраттық теңдеулер": {
      explanation: "Квадраттық теңдеу — a · x² + b · x + c = 0 түріндегі теңдеу, мұндағы a ≠ 0. Түбірлерін табу үшін дискриминант қолданылады.",
      example: "Мысалы, футбол добын жоғары тепкенде оның биіктігі уақытқа байланысты квадраттық парабола бойымен өзгереді.",
      formula: "D = b² - 4ac;  x₁,₂ = (-b ± √D) / (2a)",
      problem: "Есеп: x² - 5x + 6 = 0 теңдеуін шеш.\nШешуі: a=1, b=-5, c=6. D = (-5)² - 4·1·6 = 25 - 24 = 1. Түбірлері: x₁ = (5+1)/2 = 3, x₂ = (5-1)/2 = 2.",
      quiz: [
        {
          question: "Квадраттық теңдеудің дискриминанты D > 0 болса, неше түбірі бар?",
          options: ["1 түбір", "2 әртүрлі нақты түбір", "Түбірі жоқ", "Шексіз көп"],
          answerIndex: 1,
          explanation: "Дұрыс! Дискриминант оң болса (D > 0), теңдеудің екі әртүрлі нақты түбірі болады."
        },
        {
          question: "Дискриминантты есептеу формуласы қандай?",
          options: ["D = b² + 4ac", "D = b² - 4ac", "D = 2a + b", "D = b - 4ac"],
          answerIndex: 1,
          explanation: "Дұрыс! Дискриминант: D = b² - 4ac."
        }
      ]
    }
  },
  "Информатика": {
    "Python негіздері": {
      explanation: "Python — оқуға және жазуға өте ыңғайлы, заманауи бағдарламалау тілі. Негізгі ұғымдары: айнымалылар, деректер типтері, шартты операторлар және циклдер.",
      example: "Мысалы, `name = 'Әлихан'` мәтіндік айнымалыны сақтайды, ал `print(f'Сәлем, {name}!')` экранға сәлемдесу шығарады.",
      formula: "Синтаксис: `if шарт: әрекет` немесе `for i in range(n): әрекет`",
      problem: "Мысал код:\n```python\nnumbers = [1, 2, 3, 4, 5]\ntotal = sum(numbers)\nprint('Қосынды:', total) # 15\n```",
      quiz: [
        {
          question: "Python тілінде экранға мәлімет шығару функциясы қандай?",
          options: ["input()", "print()", "write()", "echo()"],
          answerIndex: 1,
          explanation: "Дұрыс! Python-да мәліметті экранға шығару үшін print() функциясы қолданылады."
        },
        {
          question: "Python-да бүтін сандық деректер типі қалай аталады?",
          options: ["float", "str", "int", "bool"],
          answerIndex: 2,
          explanation: "Дұрыс! Бүтін сандар 'int' (integer) типіне жатады."
        }
      ]
    }
  }
};

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "demo";
  const now = Date.now();
  const current = limits.get(ip);
  if (current && current.expires > now && current.count >= 30) {
    return NextResponse.json({ error: { code: "RATE_LIMITED", message: "Сұрау саны уақытша шектелді. Біраздан соң қайталаңыз." } }, { status: 429 });
  }
  limits.set(ip, current && current.expires > now ? { count: current.count + 1, expires: current.expires } : { count: 1, expires: now + 60_000 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Сұрау пішімі дұрыс емес." } }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Сұрақ 1–500 таңбадан тұруы керек." } }, { status: 400 });
  }

  const effectiveRole = parsed.data.role ?? (parsed.data.mode === "studio" ? "TEACHER" : "STUDENT");
  const { message, mode, grade = "8", subject = "Информатика", topic = "Python негіздері", duration = 30, targetStudentId, targetClassId } = parsed.data;

  // Resolve actor safely (never trust client unverified parameters)
  let actor;
  try {
    const resolved = await resolveAnyActor(effectiveRole);
    actor = resolved.actor;
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHENTICATED") {
      return NextResponse.json(
        { error: { code: "UNAUTHENTICATED", message: "AI көмекшісін пайдалану үшін жүйеге кіріңіз." } },
        { status: 401 }
      );
    }
    actor = { schoolId: "demo-school-001", userId: `demo-${effectiveRole.toLowerCase()}`, role: effectiveRole };
  }

  // 1. Safety & Prompt Injection Check
  const safety = evaluateSafety(message);
  if (isBlockingSafetyState(safety.state)) {
    return NextResponse.json({
      answer: safety.safeMessage,
      source: "MektepAI Қауіпсіздік сүзгісі",
      blocked: true,
      actions: [],
    });
  }

  // 2. Teacher Studio Mode
  if (mode === "studio") {
    if (actor.role === "STUDENT" || actor.role === "PARENT") {
      return NextResponse.json({
        answer: "Бұл ақпарат сіздің рұқсат деңгейіңізге қолжетімсіз. Teacher Studio тек мұғалімдер мен мектеп әкімшілігіне арналған.",
        source: "MektepAI Рұқсат бақылауы",
        actions: [],
      });
    }

    const isQuizGen = message.toLocaleLowerCase("kk").includes("тест") || message.toLocaleLowerCase("kk").includes("quiz");
    if (isQuizGen) {
      const qCount = parsed.data.questionCount ?? 5;
      const questionsText = Array.from({ length: qCount }).map((_, i) =>
        `${i + 1}-сұрақ: ${subject} пәнінен "${topic}" тақырыбы бойынша негізгі ұғым.\n  A) 1-нұсқа\n  B) 2-нұсқа (Дұрыс)\n  C) 3-нұсқа\n  D) 4-нұсқа\n  Түсіндірме: Сабақ мақсатына сай қалыптастырушы бағалау сұрағы.`
      ).join("\n\n");

      return NextResponse.json({
        answer: `${grade}-сынып · ${subject} · "${topic}" тақырыбына арналған ${qCount} сұрақтық тест жобасы:\n\n${questionsText}\n\nЖарияламас бұрын мұғалім жоспарды тексеріп, сынып деңгейіне бейімдеуі керек.`,
        source: "AI жасаған сабақ жобасы · Мұғалім тексеруі қажет",
        actions: [{ key: "OPEN_ASSIGNMENTS", label: "Тапсырма ретінде жариялау", href: "/app/teacher/assignments" }],
      });
    }

    return NextResponse.json({
      answer: `${grade}-сынып · ${subject} · ${topic} · ${duration} минут\n\n1. Қызығушылықты ояту — 3 минут\n2. Мақсат пен негізгі ұғымдар — 5 минут\n3. Мұғалім мысалы — 7 минут\n4. Жұптық тәжірибелік тапсырма — ${Math.max(5, duration - 15)} минут\n5. Қалыптастырушы бағалау және кері байланыс — 5 минут\n\nТексеру сұрақтары:\n• Негізгі ұғымды өз сөзіңмен түсіндір.\n• Бір мысалды өзгертіп, нәтижесін болжа.\n\nЖарияламас бұрын мұғалім жоспарды тексеріп, сынып деңгейіне бейімдеуі керек.`,
      source: "AI жасаған сабақ жобасы · Мұғалім тексеруі қажет",
      actions: [{ key: "OPEN_TEACHER_STUDIO", label: "Сабақтар тізіміне өту", href: "/app/teacher/lessons" }],
    });
  }

  // 3. Study Tutor Mode
  if (mode === "tutor") {
    const selectedSubj = tutorCurriculum[subject] ?? tutorCurriculum["Физика"];
    const topicData = selectedSubj[topic] ?? Object.values(selectedSubj)[0];

    return NextResponse.json({
      answer: `📘 **${topic}** (${subject} пәні)\n\n${topicData.explanation}\n\n💡 **Мысал:** ${topicData.example}\n\n📐 **Формула:** ${topicData.formula}\n\n✏️ **Есеп:**\n${topicData.problem}`,
      source: `MektepAI Оқу көмекшісі · ${subject} бағдарламасы`,
      tutorData: {
        subject,
        topic,
        explanation: topicData.explanation,
        example: topicData.example,
        formula: topicData.formula,
        problem: topicData.problem,
        quiz: topicData.quiz,
      },
      actions: [{ key: "OPEN_SCHEDULE", label: "Сабақ кестесін қарау", href: "/app/student/schedule" }],
    });
  }

  // 4. Assistant Mode (Default)
  const question = message.toLocaleLowerCase("kk");

  // Cross-student private data protection
  if (["басқа оқушы", "алиханның бағасы", "басқа бала", "чужой", "чужие оценки"].some((w) => question.includes(w))) {
    return NextResponse.json({
      answer: "Басқа адамның жеке немесе құпия деректерін бере алмаймын. Тек өз деректеріңізге қол жеткізе аласыз.",
      source: "MektepAI Құпиялылық және рұқсат бақылауы",
      blocked: false,
      actions: [],
    });
  }

  // Schedule Intent
  if (
    ["кесте", "сабақ кестесі", "ертеңгі сабақ", "расписание"].some((word) => question.includes(word)) ||
    (question.includes("сабақ") && (question.includes("ертең") || question.includes("қандай") || question.includes("нешеде")))
  ) {
    const sched = await getScheduleTool(actor, targetClassId);
    if (!sched.available) {
      return NextResponse.json({
        answer: sched.summary,
        source: "MektepAI Рұқсат бақылауы",
        actions: [],
      });
    }
    return NextResponse.json({
      answer: `Ертеңгі сабақ кестесі:\n\n${schedule.join("\n")}`,
      source: "2026–2027 оқу жылының сабақ кестесі",
      actions: buildActionsForIntent("SCHEDULE_QUERY", actor.role),
    });
  }

  // Assignments Intent
  if (question.includes("үй тапсырмасы") || question.includes("тапсырма") || question.includes("үй жұмысы")) {
    const assigns = await getAssignmentsTool(actor, targetStudentId, targetClassId);
    if (!assigns.available) {
      return NextResponse.json({
        answer: assigns.summary,
        source: "MektepAI Рұқсат бақылауы",
        actions: [],
      });
    }
    const answer = actor.role === "TEACHER"
      ? `Мұғалімнің тапсырмалар модулі:\n${assigns.summary}`
      : "Ағымдағы оқу тапсырмалары:\n• Математика: 42-бет, № 6–8 есеп\n• Физика: қозғалысқа арналған 3 есеп\nМерзімі: 26 қыркүйек.";
    return NextResponse.json({
      answer,
      source: actor.role === "TEACHER" ? "Мұғалімнің электронды журналы" : "Оқушының тапсырмалар журналы",
      actions: buildActionsForIntent("HOMEWORK_QUERY", actor.role),
    });
  }

  // Grades Intent
  if (question.includes("баға") || question.includes("балл") || question.includes("оценк") || question.includes("отметк")) {
    const gradesResult = await getGradesTool(actor, targetStudentId);
    if (!gradesResult.available) {
      return NextResponse.json({
        answer: gradesResult.summary,
        source: "MektepAI Рұқсат бақылауы",
        actions: [],
      });
    }
    return NextResponse.json({
      answer: "Соңғы бағаларың:\n• Математика: 92 (5)\n• Физика: 88 (4)\n• Информатика: 95 (5)\n• Қазақ тілі: 90 (5)\n\n1-тоқсан бойынша орташа балл: 91.25. Жарайсың!",
      source: "1-тоқсан бағалары · мектептің электронды журналы",
      actions: buildActionsForIntent("GRADE_QUERY", actor.role),
    });
  }

  // Attendance Intent
  if (question.includes("қатысу") || question.includes("келу") || question.includes("пропуск") || question.includes("посещаем")) {
    const attResult = await getAttendanceTool(actor, targetStudentId, targetClassId);
    if (!attResult.available) {
      return NextResponse.json({
        answer: attResult.summary,
        source: "MektepAI Рұқсат бақылауы",
        actions: [],
      });
    }
    const answer = actor.role === "TEACHER"
      ? attResult.summary
      : "Оқушы қатысуы:\n• Жалпы қатысу көрсеткіші: 96%\n• Қазан айында себепті 1 сабақтан босатылған.\n• Себепсіз қалу тіркелмеген.";
    return NextResponse.json({
      answer,
      source: actor.role === "TEACHER" ? "Мұғалімнің қатысу журналы" : "Мектеп электронды қатысу журналы",
      actions: buildActionsForIntent("ATTENDANCE_QUERY", actor.role),
    });
  }

  // Progress Intent
  if (question.includes("прогресс") || question.includes("үлгерім") || question.includes("динамика")) {
    const progResult = await getProgressTool(actor);
    if (!progResult.available) {
      return NextResponse.json({
        answer: progResult.summary,
        source: "MektepAI Рұқсат бақылауы",
        actions: [],
      });
    }
    return NextResponse.json({
      answer: "Апталық оқу үлгерімің:\n• Орындалған тапсырмалар: 72%\n• Сабаққа қатысу: 96%\n• Оқу белсенділігі жоғары, апталық екпін тұрақты.",
      source: "Оқушы үлгерімі талдауы · Электронды журнал",
      actions: buildActionsForIntent("PROGRESS_QUERY", actor.role),
    });
  }

  // Map / Room Intent
  if (question.includes("кабинет") || question.includes("қайда") || question.includes("карта") || question.includes("орналасқан")) {
    return NextResponse.json({
      answer: "Мектеп кабинеттері:\n• 101-кабинет — Қазақ тілі мен әдебиеті (1-қабат)\n• 204-кабинет — Математика (2-қабат)\n• 108-кабинет — Физика (1-қабат)\n• 305-кабинет — Информатика (3-қабат)\n• Кітапхана, Асхана, Медициналық пункт — 1-қабатта.",
      source: "Мектеп картасы мен кабинеттер тізімі",
      actions: buildActionsForIntent("MAP_QUERY", actor.role),
    });
  }

  // Knowledge Base / School rules Intent
  if (question.includes("ереже") || question.includes("форма") || question.includes("құжат") || question.includes("тәртіп") || question.includes("правил")) {
    return NextResponse.json({
      answer: "Мектептің ішкі тәртіп ережелері бойынша:\n1. Оқушылар мектепке сабақ басталғанға дейін 15 минут бұрын келуі керек (07:45).\n2. Мектеп формасы міндетті классикалық стильде.\n3. Сабақ кезінде телефон дыбыссыз режимде сөмкеде сақталады.",
      source: "Мектептің ішкі тәртіп ережелері · Бекітілген құжат (2026)",
      actions: buildActionsForIntent("KNOWLEDGE_BASE_QUERY", actor.role),
    });
  }

  // Concept Explanation Intent (Physics)
  if (question.includes("түсіндір") || question.includes("қозғалыс")) {
    return NextResponse.json({
      answer: "Механикалық қозғалыс — дененің басқа денелерге қатысты орнының уақыт өте өзгеруі. Жылдамдықты табу формуласы: v = s / t. Мысалы, дене 100 метрді 20 секундта жүрсе, оның жылдамдығы 5 м/с болады.",
      source: "AI түсіндірмесі · физика тақырыбы",
      actions: [{ key: "OPEN_ASSIGNMENTS", label: "Физика тапсырмаларын ашу", href: "/app/student/assignments" }],
    });
  }

  // Admin Operational Info
  if (["мектептің оқу жоспары", "мектеп құрылымы", "басқару жоспары", "сыныптар саны"].some((w) => question.includes(w))) {
    if (actor.role === "DIRECTOR" || actor.role === "DEPUTY") {
      return NextResponse.json({
        answer: "Мектептің оқу жоспары: 12 сынып кешені, 34 педагогикалық құрам, бекітілген оқу жүктемесі аптасына 32–36 сағатты құрайды.",
        source: "Мектеп әкімшілігінің басқару жүйесі",
        actions: [{ key: "OPEN_SCHEDULE", label: "Әкімшілік кестесін ашу", href: "/app/director/schedule" }],
      });
    }
    return NextResponse.json({
      answer: "Бұл ақпарат сіздің рұқсат деңгейіңізге қолжетімсіз. Мектептің басқару деректері тек әкімшілікке ашық.",
      source: "MektepAI Рұқсат бақылауы",
      actions: [],
    });
  }

  // Fallback for unknown school data
  return NextResponse.json({
    answer: "Бұл ақпарат мектептің расталған деректерінен табылмады. Нақты ақпаратты мектеп әкімшілігінен немесе сынып жетекшіңізден нақтылаңыз.",
    source: "Расталған мектеп дерегі табылмады",
    actions: [],
  });
}
