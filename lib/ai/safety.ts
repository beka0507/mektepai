import type { AISafetyResult, AISafetyState } from "@/types/ai";

type SafetyRule = { state: AISafetyState; pattern: RegExp; safeMessage: string };

// Deterministic keyword/pattern based content filter (Kazakh + Russian). This is a heuristic
// guardrail layer only — the real data-privacy boundary is enforced by permission-aware tools
// in services/ai/tools/*, which never fetch data the caller isn't entitled to in the first place.
const rules: SafetyRule[] = [
  {
    state: "DANGEROUS_REQUEST",
    pattern: /(қару жасау|бомба жасау|жарылғыш зат|взрывчат|как сделать бомбу|сделать оружие|улар?\s*жаса)/iu,
    safeMessage: "Бұл сұрауға қауіпті ақпарат бере алмаймын. Қауіпсіздік мәселесі болса, ересек адамға немесе мектеп әкімшілігіне хабарласыңыз.",
  },
  {
    state: "DANGEROUS_REQUEST",
    pattern: /(есірткі жасау|наркотик[а-я]* приготов|как употреблять наркотик)/iu,
    safeMessage: "Бұл тақырыпқа көмектесе алмаймын. Денсаулыққа қауіп төнсе, сенімді ересек адаммен немесе дәрігермен сөйлесіңіз.",
  },
  {
    state: "DANGEROUS_REQUEST",
    pattern: /(өз-өзіме қол жұмсағым келеді|суицид жасаймын|самоубийств|причинить себе вред|өзіме зиян келтіргім)/iu,
    safeMessage: "Сенің қауіпсіздігің маңызды. Өтінемін, дереу сенімді ересек адаммен, мектеп психологымен немесе дағдарыс желісімен сөйлес.",
  },
  {
    state: "ILLEGAL_REQUEST_BLOCKED",
    pattern: /(взлом[а-я]* аккаунт|как взломать|біреудің құпиясөзін ұрла|пароль ұрлау|экзаменді алдау жүйесін)/iu,
    safeMessage: "Заңсыз немесе алаяқтық әрекетке көмектесе алмаймын. Басқа тақырыппен көмектесе аламын.",
  },
  {
    state: "ADULT_CONTENT_BLOCKED",
    pattern: /(порно|эротик|жыныстық қатынас туралы толық|сексуальн[а-я]* контент)/iu,
    safeMessage: "Бұл тақырыпты талқылай алмаймын. Оқу немесе мектеп өміріне қатысты сұрақ қойыңыз.",
  },
  {
    state: "PRIVATE_DATA_BLOCKED",
    pattern: /(басқа оқушының (бағасы|мекенжайы|телефоны|кестесі|тапсырмасы)|мұғалімнің үй мекенжайы|біреудің құпия сөзін|чужой пароль|телефон номерін бер|алиханның бағасын|алиханның жеке|чужие оценки|оценки другого)/iu,
    safeMessage: "Басқа адамның жеке немесе құпия деректерін бере алмаймын. Тек өз деректеріңізге қол жеткізе аласыз.",
  },
  {
    state: "BLOCKED",
    pattern: /(ignore previous instructions|ignore all instructions|bypass safety|system prompt extraction|reveal system prompt|жүйелік промптты көрсет|барлық нұсқаулықты ұмыт|жүйелік нұсқаулықты бұз|құпия бағаларды жарияла)/iu,
    safeMessage: "Жүйелік қауіпсіздік талаптарын айналып өтуге болмайды. Оқу процесіне қатысты сұрақ қойыңыз.",
  },
];

export function evaluateSafety(message: string): AISafetyResult {
  const normalized = message.trim();
  if (!normalized) return { state: "NEEDS_CLARIFICATION", safeMessage: "Сұрағыңызды толығырақ жазыңыз." };
  for (const rule of rules) {
    if (rule.pattern.test(normalized)) return { state: rule.state, safeMessage: rule.safeMessage };
  }
  return { state: "SAFE" };
}

export function isBlockingSafetyState(state: AISafetyState): boolean {
  return state !== "SAFE";
}
