import type { Metadata } from "next";
import { AIAssistantView } from "@/components/ai/ai-assistant-view";

export const metadata: Metadata = {
  title: "AI Мектеп көмекшісі — MektepAI",
  description: "Оқушылар, мұғалімдер мен ата-аналарға арналған қауіпсіз әрі сенімді мектептік AI көмекші",
};

export default function AssistantPage() {
  return (
    <div>
      <div className="demo-breadcrumb" style={{ marginBottom: "12px" }}>
        Басты бет / AI Орталығы / Мектеп көмекшісі
      </div>
      <AIAssistantView role="STUDENT" />
    </div>
  );
}
