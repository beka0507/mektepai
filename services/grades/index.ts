import { getStoredGrades } from "@/services/academic-store";
import type { AcademicGrade } from "@/types/academic";

export async function getStudentGrades() {
  return { source: "demo" as const, grades: getStoredGrades() };
}

export async function getTeacherGrades() {
  return { source: "demo" as const, grades: getStoredGrades() };
}

export async function createGrade(input: Omit<AcademicGrade, "id">) {
  const grades = getStoredGrades();
  const newGrade: AcademicGrade = { ...input, id: `grade-${Date.now()}` };
  grades.unshift(newGrade);
  return { source: "demo" as const, grade: newGrade };
}

export async function updateGrade(id: string, patch: Partial<AcademicGrade>) {
  const grades = getStoredGrades();
  const grade = grades.find((g) => g.id === id);
  if (grade) Object.assign(grade, patch);
  return { source: "demo" as const, grade: grade ?? null };
}

export async function getSubjectSummary(subject: string) {
  const grades = getStoredGrades(subject);
  return {
    subject,
    totalGraded: grades.length,
    average: grades.length
      ? Math.round((grades.reduce((sum, g) => sum + g.value, 0) / grades.length) * 10) / 10
      : 0,
    bjb: grades.filter((g) => g.type === "BJB" || g.gradeType === "БЖБ").length,
    tjb: grades.filter((g) => g.type === "TJB" || g.gradeType === "ТЖБ").length,
  };
}
