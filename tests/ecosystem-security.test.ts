import { describe, expect, it, vi, beforeEach } from "vitest";
import * as authServer from "../lib/auth/server";
import * as supabaseServer from "../lib/supabase/server";
import { createClub, joinClub } from "../services/clubs";
import { updateExchangeItemStatus } from "../services/school-exchange";
import { answerQuestion } from "../services/anonymous-questions";
import { reviewIdea } from "../services/school-ideas";
import { updateFacilityReport } from "../services/facility-reports";
import { createFloor, createPoi } from "../services/school-map";
import { getStudentQuests, updateStudentQuestStatus, createSchoolQuest } from "../services/school-quests";

describe("Phase 5C Ecosystem Database & Service Security / IDOR Audit", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("1. Student School A -> School B club join must fail", async () => {
    vi.spyOn(authServer, "getAuthState").mockResolvedValue({
      configured: true,
      userId: "student-school-a",
      profile: {
        userId: "student-school-a",
        schoolId: "school-A-uuid",
        role: "STUDENT",
        firstName: "Айдар",
        lastName: "Серік",
        preferredLanguage: "kk",
        email: "aidar@school-a.kz",
        phone: null,
        birthDate: null,
      },
    });

    const mockClient = {
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: { id: "club-school-b", school_id: "school-B-uuid", status: "ACTIVE" },
            }),
          }),
        }),
      }),
    };
    vi.spyOn(supabaseServer, "createSupabaseServerClient").mockResolvedValue(
      mockClient as unknown as Awaited<ReturnType<typeof supabaseServer.createSupabaseServerClient>>
    );

    const result = await joinClub("club-school-b");
    expect(result.success).toBe(false);
    expect(result.error).toBe("CLUB_NOT_FOUND_OR_INACTIVE");
  });

  it("1b. Student -> create club must fail (role forbidden)", async () => {
    vi.spyOn(authServer, "getAuthState").mockResolvedValue({
      configured: true,
      userId: "student-school-a",
      profile: {
        userId: "student-school-a",
        schoolId: "school-A-uuid",
        role: "STUDENT",
        firstName: "Айдар",
        lastName: "Серік",
        preferredLanguage: "kk",
        email: "aidar@school-a.kz",
        phone: null,
        birthDate: null,
      },
    });

    const result = await createClub({ name: "Шахмат үйірмесі" });
    expect(result.success).toBe(false);
    expect(result.error).toBe("ROLE_FORBIDDEN");
  });

  it("2. Student -> another student's quests query must fail (IDOR)", async () => {
    vi.spyOn(authServer, "getAuthState").mockResolvedValue({
      configured: true,
      userId: "student-1",
      profile: {
        userId: "student-1",
        schoolId: "school-1",
        role: "STUDENT",
        firstName: "Оқушы",
        lastName: "Бір",
        preferredLanguage: "kk",
        email: "student1@school.kz",
        phone: null,
        birthDate: null,
      },
    });

    const result = await getStudentQuests("student-2");
    expect(result.studentQuests).toEqual([]);
  });

  it("3. Student -> another user's exchange item update must fail (IDOR)", async () => {
    vi.spyOn(authServer, "getAuthState").mockResolvedValue({
      configured: true,
      userId: "student-attacker",
      profile: {
        userId: "student-attacker",
        schoolId: "school-1",
        role: "STUDENT",
        firstName: "Алихан",
        lastName: "Қанат",
        preferredLanguage: "kk",
        email: "attacker@school.kz",
        phone: null,
        birthDate: null,
      },
    });

    const mockClient = {
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: { id: "item-victim", school_id: "school-1", owner_profile_id: "victim-uuid" },
            }),
          }),
        }),
      }),
    };
    vi.spyOn(supabaseServer, "createSupabaseServerClient").mockResolvedValue(
      mockClient as unknown as Awaited<ReturnType<typeof supabaseServer.createSupabaseServerClient>>
    );

    const result = await updateExchangeItemStatus("item-victim", "COMPLETED");
    expect(result.success).toBe(false);
    expect(result.error).toBe("IDOR_VIOLATION_NOT_OWNER");
  });

  it("4. Student -> another user's facility report update must fail", async () => {
    vi.spyOn(authServer, "getAuthState").mockResolvedValue({
      configured: true,
      userId: "student-random",
      profile: {
        userId: "student-random",
        schoolId: "school-1",
        role: "STUDENT",
        firstName: "Әсем",
        lastName: "Нұр",
        preferredLanguage: "kk",
        email: "asem@school.kz",
        phone: null,
        birthDate: null,
      },
    });

    const mockClient = {
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: { id: "report-1", school_id: "school-1", assigned_to: "technician-uuid" },
            }),
          }),
        }),
      }),
    };
    vi.spyOn(supabaseServer, "createSupabaseServerClient").mockResolvedValue(
      mockClient as unknown as Awaited<ReturnType<typeof supabaseServer.createSupabaseServerClient>>
    );

    const result = await updateFacilityReport("report-1", "RESOLVED", "Жөнделді");
    expect(result.success).toBe(false);
    expect(result.error).toBe("UNAUTHORIZED_RESOLVE");
  });

  it("5. Teacher -> unauthorized map edit (creating floor) must fail", async () => {
    vi.spyOn(authServer, "getAuthState").mockResolvedValue({
      configured: true,
      userId: "teacher-uuid",
      profile: {
        userId: "teacher-uuid",
        schoolId: "school-1",
        role: "TEACHER",
        firstName: "Айгүл",
        lastName: "Мұғалім",
        preferredLanguage: "kk",
        email: "aigul@school.kz",
        phone: null,
        birthDate: null,
      },
    });

    const result = await createFloor({ name: "4-қабат", floorNumber: 4 });
    expect(result.success).toBe(false);
    expect(result.error).toBe("ADMIN_REQUIRED");
  });

  it("6. Teacher -> unauthorized map edit (creating POI) must fail", async () => {
    vi.spyOn(authServer, "getAuthState").mockResolvedValue({
      configured: true,
      userId: "teacher-uuid",
      profile: {
        userId: "teacher-uuid",
        schoolId: "school-1",
        role: "TEACHER",
        firstName: "Айгүл",
        lastName: "Мұғалім",
        preferredLanguage: "kk",
        email: "aigul@school.kz",
        phone: null,
        birthDate: null,
      },
    });

    const result = await createPoi({
      floorId: "floor-1",
      name: "Жаңа кабинет",
      x: 10,
      y: 20,
    });
    expect(result.success).toBe(false);
    expect(result.error).toBe("ADMIN_REQUIRED");
  });

  it("7. Student -> admin moderation operation (answering anonymous questions) must fail", async () => {
    vi.spyOn(authServer, "getAuthState").mockResolvedValue({
      configured: true,
      userId: "student-uuid",
      profile: {
        userId: "student-uuid",
        schoolId: "school-1",
        role: "STUDENT",
        firstName: "Оқушы",
        lastName: "Тест",
        preferredLanguage: "kk",
        email: "student@school.kz",
        phone: null,
        birthDate: null,
      },
    });

    const result = await answerQuestion("question-1", "Рұқсатсыз жауап");
    expect(result.success).toBe(false);
    expect(result.error).toBe("ADMIN_REQUIRED");
  });

  it("8. Student -> admin moderation operation (reviewing ideas) must fail", async () => {
    vi.spyOn(authServer, "getAuthState").mockResolvedValue({
      configured: true,
      userId: "student-uuid",
      profile: {
        userId: "student-uuid",
        schoolId: "school-1",
        role: "STUDENT",
        firstName: "Оқушы",
        lastName: "Тест",
        preferredLanguage: "kk",
        email: "student@school.kz",
        phone: null,
        birthDate: null,
      },
    });

    const result = await reviewIdea("idea-1", "APPROVED", "Бекітілді");
    expect(result.success).toBe(false);
    expect(result.error).toBe("ADMIN_REQUIRED");
  });

  it("9. Student -> create school quests must fail", async () => {
    vi.spyOn(authServer, "getAuthState").mockResolvedValue({
      configured: true,
      userId: "student-uuid",
      profile: {
        userId: "student-uuid",
        schoolId: "school-1",
        role: "STUDENT",
        firstName: "Оқушы",
        lastName: "Тест",
        preferredLanguage: "kk",
        email: "student@school.kz",
        phone: null,
        birthDate: null,
      },
    });

    const result = await createSchoolQuest({ title: "Жаңа квест" });
    expect(result.success).toBe(false);
    expect(result.error).toBe("ADMIN_REQUIRED");
  });

  it("10. Teacher -> student quest progress update must fail (student only)", async () => {
    vi.spyOn(authServer, "getAuthState").mockResolvedValue({
      configured: true,
      userId: "teacher-uuid",
      profile: {
        userId: "teacher-uuid",
        schoolId: "school-1",
        role: "TEACHER",
        firstName: "Айгүл",
        lastName: "Мұғалім",
        preferredLanguage: "kk",
        email: "teacher@school.kz",
        phone: null,
        birthDate: null,
      },
    });

    const result = await updateStudentQuestStatus("quest-1", "COMPLETED");
    expect(result.success).toBe(false);
    expect(result.error).toBe("ONLY_STUDENTS_PROGRESS_QUESTS");
  });
});
