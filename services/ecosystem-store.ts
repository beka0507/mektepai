import type {
  Club,
  ClubMembership,
  FacilityReport,
  LostFoundItem,
  SchoolExchangeItem,
  SchoolIdea,
  AnonymousQuestion,
  SchoolQuest,
  StudentQuest,
} from "@/types/ecosystem";

type EcosystemGlobalState = {
  clubs: Club[];
  clubMemberships: ClubMembership[];
  lostFoundItems: LostFoundItem[];
  exchangeItems: SchoolExchangeItem[];
  ideas: SchoolIdea[];
  questions: AnonymousQuestion[];
  facilityReports: FacilityReport[];
  schoolQuests: SchoolQuest[];
  studentQuests: StudentQuest[];
};

const ecosystemKey = Symbol.for("mektepai.ecosystemGlobalState");
const store = globalThis as unknown as Record<symbol, EcosystemGlobalState | undefined>;

function initEcosystemState(): EcosystemGlobalState {
  const now = new Date().toISOString();
  return {
    clubs: [
      {
        id: "club-1",
        schoolId: "school-default",
        name: "Робототехника және Arduino",
        description: "Микроконтроллерлер, электроника негіздері және робот құрастыру үйірмесі.",
        leaderProfileId: "teacher-informatics",
        roomId: "room-204",
        scheduleText: "Сәрсенбі, 15:30 — 17:00",
        capacity: 20,
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "club-2",
        schoolId: "school-default",
        name: "Тоғызқұмалақ және Шахмат",
        description: "Ұлттық ойындар мен стратегиялық ойлау клубы.",
        leaderProfileId: "teacher-pe",
        roomId: "room-108",
        scheduleText: "Жұма, 16:00 — 17:30",
        capacity: 25,
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "club-3",
        schoolId: "school-default",
        name: "Debate Club (Пікірсайыс)",
        description: "Көпшілік алдында сөйлеу шеберлігі және парламенттік пікірсайыс.",
        leaderProfileId: "teacher-history",
        roomId: "room-302",
        scheduleText: "Сейсенбі, 15:00 — 16:30",
        capacity: 30,
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "club-4",
        schoolId: "school-default",
        name: "Жас экологтар клубы",
        description: "Қоршаған ортаны қорғау және мектеп жылыжайы бойынша зерттеу жобалары.",
        leaderProfileId: "teacher-bio",
        roomId: "room-212",
        scheduleText: "Бейсенбі, 16:00 — 17:00",
        capacity: 15,
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
      },
    ],
    clubMemberships: [
      {
        id: "cm-1",
        clubId: "club-1",
        studentId: "demo-student",
        status: "ACTIVE",
        joinedAt: now,
        createdAt: now,
      },
    ],
    lostFoundItems: [
      {
        id: "lf-1",
        schoolId: "school-default",
        title: "Көк спорттық сөмке (Nike)",
        description: "Ішінде спорт киімі бар сөмке ұмытылып кеткен.",
        category: "CLOTHING",
        location: "Спортзал киім ауыстыратын бөлме",
        reportedAt: now,
        imageUrl: null,
        status: "OPEN",
        reportedBy: "Кезекші мұғалім",
        moderatedBy: null,
        moderationNote: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "lf-2",
        schoolId: "school-default",
        title: "Физика 8-сынып оқулығы",
        description: "Оқу залы үстелінің үстінде қалып кеткен оқулық.",
        category: "BOOKS",
        location: "Кітапхана (2-қабат)",
        reportedAt: now,
        imageUrl: null,
        status: "OPEN",
        reportedBy: "Кітапханашы",
        moderatedBy: null,
        moderationNote: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "lf-3",
        schoolId: "school-default",
        title: "Кілттер бауы (MektepAI брелок)",
        description: "Қоңыр кілт үш кілтпен бірге табылды.",
        category: "KEYS",
        location: "1-қабат гардероб маңы",
        reportedAt: now,
        imageUrl: null,
        status: "OPEN",
        reportedBy: "Вахтер",
        moderatedBy: null,
        moderationNote: null,
        createdAt: now,
        updatedAt: now,
      },
    ],
    exchangeItems: [
      {
        id: "ex-1",
        schoolId: "school-default",
        ownerProfileId: "student-1",
        title: "Геометрия 8-сынып есептер жинағы",
        description: "Таза күйде, қарындашпен сызылмаған. 7 немесе 8-сынып оқушысына тегін беремін.",
        category: "BOOKS",
        condition: "LIKE_NEW",
        exchangeType: "GIVE_AWAY",
        status: "ACTIVE",
        imageUrl: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "ex-2",
        schoolId: "school-default",
        ownerProfileId: "student-2",
        title: "Мектеп формасы пиджагы (140-146 өлшем)",
        description: "Қою көк түсті, 1 жыл киілген, сапасы өте жақсы.",
        category: "UNIFORM",
        condition: "GOOD",
        exchangeType: "EXCHANGE",
        status: "ACTIVE",
        imageUrl: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "ex-3",
        schoolId: "school-default",
        ownerProfileId: "student-3",
        title: "Сызғыштар мен циркуль жинағы",
        description: "Жаңа қаптамадағы сызба жинағы. Қажет оқушыға тегін.",
        category: "STATIONERY",
        condition: "NEW",
        exchangeType: "GIVE_AWAY",
        status: "ACTIVE",
        imageUrl: null,
        createdAt: now,
        updatedAt: now,
      },
    ],
    ideas: [
      {
        id: "idea-1",
        schoolId: "school-default",
        authorProfileId: "student-1",
        title: "Мектеп кітапханасына цифрлық оқу бұрышын қосу",
        description: "Кітапханада планшеттер мен электронды оқулықтарға арналған тыныш аймақ жасалса.",
        category: "TECHNOLOGY",
        status: "APPROVED",
        adminNote: "Ұсыныс мақұлданды, келесі тоқсанда 4 планшет орнатылады.",
        reviewedBy: "Оқу ісі меңгерушісі",
        reviewedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "idea-2",
        schoolId: "school-default",
        authorProfileId: "student-2",
        title: "Үлкен үзілісте үстел теннисі ойындары",
        description: "Спорт залы фойесіне үстел теннисін орнату арқылы салауатты өмір салтын дамыту.",
        category: "EVENTS",
        status: "IN_REVIEW",
        adminNote: null,
        reviewedBy: null,
        reviewedAt: null,
        createdAt: now,
        updatedAt: now,
      },
    ],
    questions: [
      {
        id: "q-1",
        schoolId: "school-default",
        submittedBy: null,
        question: "Мектеп формасында қыс мезгілінде жылы жемпір киюге бола ма?",
        status: "ANSWERED",
        answer: "Иә, бір түсті (қою көк немесе қара) классикалық жемпір киюге ресми рұқсат етіледі.",
        answeredBy: "Әкімшілік",
        answeredAt: now,
        visibility: "PUBLIC",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "q-2",
        schoolId: "school-default",
        submittedBy: null,
        question: "Аудандық пәндік олимпиадаға қатысушылар тізімі қашан шығады?",
        status: "ANSWERED",
        answer: "Олимпиада тізімі қараша айының 5-і күні бекітіліп, хабарландырулар тақтасында жарияланады.",
        answeredBy: "Оқу бөлімі",
        answeredAt: now,
        visibility: "PUBLIC",
        createdAt: now,
        updatedAt: now,
      },
    ],
    facilityReports: [
      {
        id: "fr-1",
        schoolId: "school-default",
        reporterProfileId: "demo-user",
        roomId: "room-204",
        title: "204-кабинет проекторының HDMI кабелі ауыстыруды қажет етеді",
        description: "Проектор суреті кейде үзіліп тұр, кабельді жаңарту қажет.",
        category: "HARDWARE",
        priority: "MEDIUM",
        status: "IN_PROGRESS",
        assignedTo: "IT маман",
        resolutionNote: null,
        resolvedAt: null,
        createdAt: now,
        updatedAt: now,
      },
    ],
    schoolQuests: [
      {
        id: "quest-1",
        schoolId: "school-default",
        title: "Цифрлық мектеппен танысу",
        description: "Өзіңіздің оқушы профиліңізді тексеріп, сабақ кестесін қарап шығыңыз.",
        type: "EXPLORE",
        targetPoiId: null,
        orderIndex: 1,
        badgeKey: "WELCOME_BADGE",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "quest-2",
        schoolId: "school-default",
        title: "Үйірмеге қатысу",
        description: "Мектеп өміріндегі үйірмелер тізімін көріп, өзіңізге ұнайтын клубты таңдаңыз.",
        type: "COMMUNITY",
        targetPoiId: null,
        orderIndex: 2,
        badgeKey: "CLUB_EXPLORER",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "quest-3",
        schoolId: "school-default",
        title: "Тапсырманы уақытында тапсыру",
        description: "Берілген үй тапсырмасын портал арқылы мұғалімге жіберіңіз.",
        type: "ACADEMIC",
        targetPoiId: null,
        orderIndex: 3,
        badgeKey: "HOMEWORK_HERO",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
    studentQuests: [
      {
        id: "sq-1",
        questId: "quest-1",
        studentProfileId: "demo-student",
        status: "COMPLETED",
        completedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "sq-2",
        questId: "quest-2",
        studentProfileId: "demo-student",
        status: "AVAILABLE",
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "sq-3",
        questId: "quest-3",
        studentProfileId: "demo-student",
        status: "AVAILABLE",
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}

function getStore(): EcosystemGlobalState {
  if (!store[ecosystemKey]) {
    store[ecosystemKey] = initEcosystemState();
  }
  return store[ecosystemKey]!;
}

export function getStoredClubs() {
  return getStore().clubs;
}

export function addStoredClub(club: Club) {
  const s = getStore();
  s.clubs.unshift(club);
  return club;
}

export function getStoredClubMemberships(studentId = "demo-student") {
  return getStore().clubMemberships.filter((m) => m.studentId === studentId);
}

export function joinStoredClub(clubId: string, studentId = "demo-student") {
  const s = getStore();
  const existing = s.clubMemberships.find((m) => m.clubId === clubId && m.studentId === studentId);
  if (existing) {
    existing.status = "ACTIVE";
    return existing;
  }
  const membership: ClubMembership = {
    id: `cm-${Date.now()}`,
    clubId,
    studentId,
    status: "ACTIVE",
    joinedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  s.clubMemberships.push(membership);
  return membership;
}

export function leaveStoredClub(clubId: string, studentId = "demo-student") {
  const s = getStore();
  const idx = s.clubMemberships.findIndex((m) => m.clubId === clubId && m.studentId === studentId);
  if (idx >= 0) {
    s.clubMemberships.splice(idx, 1);
    return true;
  }
  return false;
}

export function getStoredLostFoundItems() {
  return getStore().lostFoundItems;
}

export function addStoredLostFoundItem(item: LostFoundItem) {
  const s = getStore();
  s.lostFoundItems.unshift(item);
  return item;
}

export function getStoredExchangeItems() {
  return getStore().exchangeItems;
}

export function addStoredExchangeItem(item: SchoolExchangeItem) {
  const s = getStore();
  s.exchangeItems.unshift(item);
  return item;
}

export function getStoredIdeas() {
  return getStore().ideas;
}

export function addStoredIdea(idea: SchoolIdea) {
  const s = getStore();
  s.ideas.unshift(idea);
  return idea;
}

export function getStoredQuestions() {
  return getStore().questions;
}

export function addStoredQuestion(question: AnonymousQuestion) {
  const s = getStore();
  s.questions.unshift(question);
  return question;
}

export function getStoredFacilityReports() {
  return getStore().facilityReports;
}

export function addStoredFacilityReport(report: FacilityReport) {
  const s = getStore();
  s.facilityReports.unshift(report);
  return report;
}

export function getStoredQuests() {
  return getStore().schoolQuests;
}

export function getStoredStudentQuests(studentId = "demo-student") {
  return getStore().studentQuests.filter((sq) => sq.studentProfileId === studentId);
}

export function completeStoredQuest(questId: string, studentId = "demo-student") {
  const s = getStore();
  const existing = s.studentQuests.find((sq) => sq.questId === questId && sq.studentProfileId === studentId);
  if (existing) {
    existing.status = "COMPLETED";
    existing.completedAt = new Date().toISOString();
    return existing;
  }
  const newSq: StudentQuest = {
    id: `sq-${Date.now()}`,
    questId,
    studentProfileId: studentId,
    status: "COMPLETED",
    completedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  s.studentQuests.push(newSq);
  return newSq;
}

