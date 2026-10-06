export type ClubStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";
export type ClubMembershipStatus = "PENDING" | "ACTIVE" | "LEFT" | "REJECTED";

export type Club = {
  id: string;
  schoolId: string;
  name: string;
  description: string;
  leaderProfileId: string | null;
  roomId: string | null;
  scheduleText: string;
  capacity: number | null;
  status: ClubStatus;
  createdAt: string;
  updatedAt: string;
};

export type ClubMembership = {
  id: string;
  clubId: string;
  studentId: string;
  status: ClubMembershipStatus;
  joinedAt: string;
  createdAt: string;
};

export type LostFoundCategory =
  | "CLOTHING"
  | "ELECTRONICS"
  | "BOOKS"
  | "STATIONERY"
  | "KEYS"
  | "ACCESSORIES"
  | "OTHER";

export type LostFoundStatus = "OPEN" | "CLAIMED" | "RETURNED" | "ARCHIVED";

export type LostFoundItem = {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  category: LostFoundCategory;
  location: string;
  reportedAt: string;
  imageUrl: string | null;
  status: LostFoundStatus;
  reportedBy: string;
  moderatedBy: string | null;
  moderationNote: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ExchangeCategory = "UNIFORM" | "BOOKS" | "STATIONERY" | "SPORTS" | "ELECTRONICS" | "OTHER";
export type ExchangeCondition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";
export type ExchangeType = "GIVE_AWAY" | "EXCHANGE";
export type ExchangeStatus = "ACTIVE" | "RESERVED" | "COMPLETED" | "ARCHIVED";

export type SchoolExchangeItem = {
  id: string;
  schoolId: string;
  ownerProfileId: string;
  title: string;
  description: string;
  category: ExchangeCategory;
  condition: ExchangeCondition;
  exchangeType: ExchangeType;
  status: ExchangeStatus;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type QuestionStatus = "NEW" | "IN_REVIEW" | "ANSWERED" | "ARCHIVED";
export type QuestionVisibility = "PRIVATE" | "PUBLIC";

export type AnonymousQuestion = {
  id: string;
  schoolId: string;
  submittedBy: string | null;
  question: string;
  status: QuestionStatus;
  answer: string | null;
  answeredBy: string | null;
  answeredAt: string | null;
  visibility: QuestionVisibility;
  createdAt: string;
  updatedAt: string;
};

export type IdeaCategory = "ACADEMIC" | "FACILITY" | "FOOD" | "EVENTS" | "TECHNOLOGY" | "GENERAL";
export type IdeaStatus = "NEW" | "IN_REVIEW" | "APPROVED" | "IMPLEMENTED" | "REJECTED";

export type SchoolIdea = {
  id: string;
  schoolId: string;
  authorProfileId: string | null;
  title: string;
  description: string;
  category: IdeaCategory;
  status: IdeaStatus;
  adminNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type FacilityCategory =
  | "FURNITURE"
  | "ELECTRICAL"
  | "PLUMBING"
  | "HARDWARE"
  | "SOFTWARE"
  | "CLEANLINESS"
  | "SAFETY"
  | "OTHER";

export type FacilityPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type FacilityStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

export type FacilityReport = {
  id: string;
  schoolId: string;
  reporterProfileId: string;
  roomId: string | null;
  title: string;
  description: string;
  category: FacilityCategory;
  priority: FacilityPriority;
  status: FacilityStatus;
  assignedTo: string | null;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MapFloor = {
  id: string;
  schoolId: string;
  name: string;
  floorNumber: number;
  mapData: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
};

export type PoiType =
  | "CLASSROOM"
  | "LAB"
  | "LIBRARY"
  | "CAFETERIA"
  | "MEDICAL"
  | "GYM"
  | "ADMINISTRATION"
  | "RESTROOM"
  | "ENTRANCE"
  | "OTHER";

export type MapPoi = {
  id: string;
  schoolId: string;
  floorId: string;
  name: string;
  code: string | null;
  type: PoiType;
  x: number;
  y: number;
  width: number | null;
  height: number | null;
  roomId: string | null;
  responsibleProfileId: string | null;
  equipment: string[];
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

export type QuestType = "EXPLORE" | "MEET" | "ACADEMIC" | "COMMUNITY";
export type StudentQuestStatus = "LOCKED" | "AVAILABLE" | "COMPLETED";

export type SchoolQuest = {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  type: QuestType;
  targetPoiId: string | null;
  orderIndex: number;
  badgeKey: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type StudentQuest = {
  id: string;
  questId: string;
  studentProfileId: string;
  status: StudentQuestStatus;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

