import { getStoredSubmissions, saveSubmission, gradeSubmission } from "@/services/academic-store";
import { dispatchNotification } from "@/services/schools/operations";
import type { AcademicSubmission } from "@/types/academic";

export async function getStudentSubmission(assignmentId: string, studentId = "demo-student") {
  const all = getStoredSubmissions(assignmentId);
  return {
    source: "demo" as const,
    submission: all.find((s) => s.studentId === studentId) || null,
  };
}

export async function getAssignmentSubmissions(assignmentId: string) {
  return {
    source: "demo" as const,
    submissions: getStoredSubmissions(assignmentId),
  };
}

export async function submitAssignment(input: Pick<AcademicSubmission, "assignmentId" | "studentId" | "content">) {
  const sub = saveSubmission({
    assignmentId: input.assignmentId,
    studentId: input.studentId,
    studentName: "Ерасыл Тұрсынов",
    content: input.content,
  });
  dispatchNotification(
    "teacher",
    "study",
    "Жаңа тапсырма жауабы келіп түсті",
    `Оқушы ${sub.studentName} тапсырма бойынша жауабын жіберді.`
  );
  return { source: "demo" as const, submission: sub };
}

export async function reviewSubmission(id: string, patch: Pick<AcademicSubmission, "score" | "feedback">) {
  const sub = gradeSubmission(id, patch.score ?? 100, patch.feedback ?? "Жақсы орындалған");
  if (sub) {
    const scoreVal = patch.score ?? 100;
    dispatchNotification(
      sub.studentId,
      "study",
      "Тапсырмаңыз тексерілді",
      `Тапсырма нәтижесі: ${scoreVal}/100. Мұғалім пікірі: ${patch.feedback ?? "Жақсы орындалған"}`
    );
    dispatchNotification(
      "parent",
      "study",
      "Баланың жаңа бағасы",
      `Оқушының тапсырмасы тексеріліп, ${scoreVal}/100 бағасы қойылды.`
    );
  }
  return {
    source: "demo" as const,
    submission: sub,
  };
}
