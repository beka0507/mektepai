import { getStoredAssignments, saveAssignment } from "@/services/academic-store";
import { dispatchNotification } from "@/services/schools/operations";
import type { AcademicAssignment, AcademicAssignmentStatus } from "@/types/academic";

export async function getStudentAssignments(): Promise<{ source: "demo" | "supabase"; assignments: AcademicAssignment[] }> {
  const assignments = getStoredAssignments().filter((a) => a.status === "published");
  return { source: "demo", assignments };
}

export async function getTeacherAssignments(): Promise<{ source: "demo" | "supabase"; assignments: AcademicAssignment[] }> {
  return { source: "demo", assignments: getStoredAssignments() };
}

export async function createAssignment(input: Omit<AcademicAssignment, "id">): Promise<AcademicAssignment> {
  const item = saveAssignment({
    title: input.title,
    subject: input.subject,
    className: input.className,
    description: input.description,
    dueAt: input.dueAt,
    teacher: input.teacher,
  });
  dispatchNotification(
    "students",
    "study",
    `Жаңа тапсырма: ${item.subject}`,
    `${item.className} сыныбына жаңа үй тапсырмасы тағайындалды: ${item.title}`
  );
  return item;
}

export async function updateAssignment(id: string, patch: Partial<AcademicAssignment>): Promise<AcademicAssignment | null> {
  const item = getStoredAssignments().find((a) => a.id === id);
  if (!item) return null;
  Object.assign(item, patch);
  return item;
}

export async function publishAssignment(id: string) {
  const item = getStoredAssignments().find((a) => a.id === id);
  if (item) item.status = "published";
  return { ok: Boolean(item), status: "published" as AcademicAssignmentStatus };
}

export async function closeAssignment(id: string) {
  const item = getStoredAssignments().find((a) => a.id === id);
  if (item) item.status = "closed";
  return { ok: Boolean(item), status: "closed" as AcademicAssignmentStatus };
}

export async function archiveAssignment(id: string) {
  const item = getStoredAssignments().find((a) => a.id === id);
  if (item) item.status = "archived";
  return { ok: Boolean(item), status: "archived" as AcademicAssignmentStatus };
}
