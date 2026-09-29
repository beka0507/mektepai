export const userRoles = ["STUDENT", "TEACHER", "PARENT", "DEPUTY", "DIRECTOR"] as const;

export type UserRole = (typeof userRoles)[number];

export type Profile = {
  userId: string;
  schoolId: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  preferredLanguage: "kk" | "ru" | "en";
  email: string;
  phone: string | null;
  birthDate: string | null;
};

export type AuthState = {
  configured: boolean;
  userId: string | null;
  profile: Profile | null;
};