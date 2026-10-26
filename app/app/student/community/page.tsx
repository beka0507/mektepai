import type { Metadata } from "next";
import { getSchoolClubs, getStudentClubMemberships } from "@/services/clubs";
import { listLostFoundItems } from "@/services/lost-found";
import { listExchangeItems } from "@/services/school-exchange";
import { listIdeas } from "@/services/school-ideas";
import { listPublicQuestions } from "@/services/anonymous-questions";
import { listFacilityReports } from "@/services/facility-reports";
import { getStudentQuests, listSchoolQuests } from "@/services/school-quests";
import { CommunityHub } from "@/components/community/community-hub";

export const metadata: Metadata = { title: "Мектеп өмірі мен экожүйе — Оқушы" };

export default async function StudentCommunityPage() {
  const [
    clubsRes,
    membershipsRes,
    lfRes,
    exRes,
    ideasRes,
    questionsRes,
    reportsRes,
    questsRes,
    studentQuestsRes,
  ] = await Promise.all([
    getSchoolClubs(),
    getStudentClubMemberships(),
    listLostFoundItems(),
    listExchangeItems(),
    listIdeas(),
    listPublicQuestions(),
    listFacilityReports(),
    listSchoolQuests(),
    getStudentQuests(),
  ]);

  return (
    <>
      <div className="demo-breadcrumb">Оқушы / Мектеп өмірі</div>
      <div className="demo-heading">
        <div>
          <h1>Мектеп қауымдастығы және экожүйе</h1>
          <p>Үйірмелер, табылған заттар бюросы, зат алмасу, мектепке ұсыныстар, анонимді сұрақтар мен квесттер.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>
      <CommunityHub
        initialClubs={clubsRes.clubs}
        initialMemberships={membershipsRes.memberships}
        initialLostFound={lfRes.items}
        initialExchange={exRes.items}
        initialIdeas={ideasRes.ideas}
        initialQuestions={questionsRes.questions}
        initialReports={reportsRes.reports}
        initialQuests={questsRes.quests}
        initialStudentQuests={studentQuestsRes.studentQuests}
      />
    </>
  );
}

