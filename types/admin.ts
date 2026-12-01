export type AdminRole = "DIRECTOR" | "DEPUTY";
export type AdminProfile = { userId: string; firstName: string; lastName: string; role: AdminRole; email: string };
export type AdminStats = { students: number; teachers: number; classes: number; attendance: number | null; activeStudents: number; teacherActivity: number | null; pendingActions: number };
export type AdminRecord = { id: string; title: string; description: string; status?: string; meta?: string };
export type AdminOverview = { profile: AdminProfile; stats: AdminStats; teachers: AdminRecord[]; students: AdminRecord[]; classes: AdminRecord[]; events: AdminRecord[]; announcements: AdminRecord[]; emergencies: AdminRecord[]; audit: AdminRecord[] };
