import { getAuthState } from "@/lib/auth/server";
import { DEMO_TEACHER_CLASSES, DEMO_MY_CLASS } from "@/lib/demo/teacher";
import { getSchoolClasses, getSchoolTeachers, getParentLinkRequests } from "@/services/schools/operations";
import { getStoredAnnouncements } from "@/services/academic-store";
import type { MyClassData, TeacherClass } from "@/types/teacher";

export async function getTeacherClasses(): Promise<{ source: "demo" | "supabase"; classes: TeacherClass[] }> {
  const auth = await getAuthState();
  const schoolClasses = getSchoolClasses();
  const teachers = getSchoolTeachers();
  const currentTeacher = teachers.find((t) => t.userId === auth.userId || t.id === auth.userId) ?? teachers[0];

  const assignedClasses: TeacherClass[] = schoolClasses
    .filter((c) => currentTeacher.classes.includes(c.name))
    .map((c) => ({
      id: c.id,
      name: c.name,
      academicYear: c.academicYear,
      subject: currentTeacher.subjects[0] ?? "Информатика",
      room: "304",
      studentCount: c.studentCount,
      isClassTeacher: c.classTeacherId === currentTeacher.userId,
    }));

  return {
    source: auth.configured ? "supabase" : "demo",
    classes: assignedClasses.length > 0 ? assignedClasses : DEMO_TEACHER_CLASSES,
  };
}

export async function getTeacherMyClass(): Promise<{ source: "demo" | "supabase"; data: MyClassData | null }> {
  const auth = await getAuthState();
  const teachers = getSchoolTeachers();
  const currentTeacher = teachers.find((t) => t.userId === auth.userId || t.id === auth.userId) ?? teachers[0];

  if (!currentTeacher.classTeacherOfClassId) {
    return { source: "demo", data: null };
  }

  const schoolClasses = getSchoolClasses();
  const myClass = schoolClasses.find((c) => c.id === currentTeacher.classTeacherOfClassId || c.name === currentTeacher.classTeacherOfClassName);
  if (!myClass) {
    return { source: "demo", data: null };
  }

  const requests = getParentLinkRequests({ classId: myClass.id });
  const announcements = getStoredAnnouncements("CLASS");

  const data: MyClassData = {
    classInfo: {
      id: myClass.id,
      name: myClass.name,
      academicYear: myClass.academicYear,
      subject: currentTeacher.subjects[0] ?? "Информатика",
      room: "304",
      studentCount: myClass.studentCount > 0 ? myClass.studentCount : DEMO_MY_CLASS.students.length,
      isClassTeacher: true,
    },
    students: DEMO_MY_CLASS.students,
    attendance: DEMO_MY_CLASS.attendance,
    parentLinkRequests: requests,
    announcements,
  };

  return { source: auth.configured ? "supabase" : "demo", data };
}
