import type { Metadata } from "next";
import { StudyTutorView } from "@/components/ai/study-tutor-view";

export const metadata: Metadata = {
  title: "Оқу көмекшісі (AI Tutor) — MektepAI",
  description: "Оқушыларға күрделі тақырыптарды түсіндіру, есеп шығару және интерактивті тесттер",
};

export default function TutorPage() {
  return (
    <div>
      <div className="demo-breadcrumb" style={{ marginBottom: "12px" }}>
        Басты бет / AI Орталығы / Оқу көмекшісі
      </div>
      <StudyTutorView />
    </div>
  );
}
