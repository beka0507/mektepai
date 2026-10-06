import type { Metadata } from "next";
import { TeacherStudioView } from "@/components/ai/teacher-studio-view";

export const metadata: Metadata = {
  title: "Teacher Studio (Мұғалім зертханасы) — MektepAI",
  description: "Мұғалімдерге сабақ жоспарларын жасау және тест құрастыру көмекшісі",
};

export default function StudioPage() {
  return (
    <div>
      <div className="demo-breadcrumb" style={{ marginBottom: "12px" }}>
        Басты бет / Мұғалім кеңістігі / Teacher Studio
      </div>
      <TeacherStudioView />
    </div>
  );
}
