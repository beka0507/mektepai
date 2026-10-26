"use client";

import { useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lightbulb,
  MapPin,
  Repeat,
  Search,
  Users,
  Wrench,
} from "lucide-react";
import type {
  Club,
  ClubMembership,
  FacilityReport,
  LostFoundItem,
  SchoolExchangeItem,
  SchoolIdea,
  AnonymousQuestion,
  SchoolQuest,
  StudentQuest,
} from "@/types/ecosystem";

type TabKey = "clubs" | "lost-found" | "exchange" | "ideas" | "questions" | "reports" | "quests";

interface CommunityHubProps {
  initialClubs: Club[];
  initialMemberships: ClubMembership[];
  initialLostFound: LostFoundItem[];
  initialExchange: SchoolExchangeItem[];
  initialIdeas: SchoolIdea[];
  initialQuestions: Omit<AnonymousQuestion, "submittedBy">[];
  initialReports: FacilityReport[];
  initialQuests: SchoolQuest[];
  initialStudentQuests: StudentQuest[];
}

export function CommunityHub({
  initialClubs,
  initialMemberships,
  initialLostFound,
  initialExchange,
  initialIdeas,
  initialQuestions,
  initialReports,
  initialQuests,
  initialStudentQuests,
}: CommunityHubProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("clubs");

  // State
  const [clubs] = useState<Club[]>(initialClubs);
  const [memberships, setMemberships] = useState<ClubMembership[]>(initialMemberships);
  const [lostFound, setLostFound] = useState<LostFoundItem[]>(initialLostFound);
  const [exchange, setExchange] = useState<SchoolExchangeItem[]>(initialExchange);
  const [ideas, setIdeas] = useState<SchoolIdea[]>(initialIdeas);
  const [questions, setQuestions] = useState<Omit<AnonymousQuestion, "submittedBy">[]>(initialQuestions);
  const [reports, setReports] = useState<FacilityReport[]>(initialReports);
  const [quests] = useState<SchoolQuest[]>(initialQuests);
  const [studentQuests, setStudentQuests] = useState<StudentQuest[]>(initialStudentQuests);

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  // Forms
  const [lfTitle, setLfTitle] = useState("");
  const [lfLocation, setLfLocation] = useState("");
  const [lfCategory, setLfCategory] = useState("OTHER");
  const [lfDesc, setLfDesc] = useState("");

  const [exTitle, setExTitle] = useState("");
  const [exCategory, setExCategory] = useState("BOOKS");
  const [exCondition, setExCondition] = useState("LIKE_NEW");
  const [exType, setExType] = useState("GIVE_AWAY");
  const [exDesc, setExDesc] = useState("");

  const [ideaTitle, setIdeaTitle] = useState("");
  const [ideaCategory, setIdeaCategory] = useState("GENERAL");
  const [ideaDesc, setIdeaDesc] = useState("");

  const [anonQuestion, setAnonQuestion] = useState("");

  const [repTitle, setRepTitle] = useState("");
  const [repRoom, setRepRoom] = useState("");
  const [repCategory, setRepCategory] = useState("HARDWARE");
  const [repPriority, setRepPriority] = useState("MEDIUM");
  const [repDesc, setRepDesc] = useState("");

  async function handleToggleClub(clubId: string) {
    const isMember = memberships.some((m) => m.clubId === clubId && m.status === "ACTIVE");
    const action = isMember ? "leave" : "join";
    try {
      const res = await fetch("/api/community/clubs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, clubId }),
      });
      if (res.ok) {
        if (isMember) {
          setMemberships((prev) => prev.filter((m) => m.clubId !== clubId));
        } else {
          setMemberships((prev) => [
            ...prev,
            { id: `cm-${Date.now()}`, clubId, studentId: "me", status: "ACTIVE", joinedAt: new Date().toISOString(), createdAt: new Date().toISOString() },
          ]);
        }
      }
    } catch {
      // ignore
    }
  }

  async function handleCompleteQuest(questId: string) {
    try {
      const res = await fetch("/api/community/quests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questId }),
      });
      if (res.ok) {
        setStudentQuests((prev) => [
          ...prev.filter((q) => q.questId !== questId),
          { id: `sq-${Date.now()}`, questId, studentProfileId: "me", status: "COMPLETED", completedAt: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        ]);
      }
    } catch {
      // ignore
    }
  }

  async function handleSubmitLostFound(e: React.FormEvent) {
    e.preventDefault();
    if (!lfTitle || !lfLocation) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/community/lost-found", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: lfTitle, location: lfLocation, category: lfCategory, description: lfDesc }),
      });
      if (res.ok) {
        setMessage("Табылған зат хабарландыруы қосылды!");
        const newItem: LostFoundItem = {
          id: `lf-${Date.now()}`,
          schoolId: "school-default",
          title: lfTitle,
          description: lfDesc,
          category: lfCategory as LostFoundItem["category"],
          location: lfLocation,
          reportedAt: new Date().toISOString(),
          imageUrl: null,
          status: "OPEN",
          reportedBy: "Оқушы",
          moderatedBy: null,
          moderationNote: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setLostFound((prev) => [newItem, ...prev]);
        setLfTitle("");
        setLfLocation("");
        setLfDesc("");
        setTimeout(() => setMessage(""), 3000);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitExchange(e: React.FormEvent) {
    e.preventDefault();
    if (!exTitle) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/community/exchange", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: exTitle,
          category: exCategory,
          condition: exCondition,
          exchangeType: exType,
          description: exDesc,
        }),
      });
      if (res.ok) {
        setMessage("Зат алмасу хабарландыруы жарияланды!");
        const newItem: SchoolExchangeItem = {
          id: `ex-${Date.now()}`,
          schoolId: "school-default",
          ownerProfileId: "me",
          title: exTitle,
          description: exDesc,
          category: exCategory as SchoolExchangeItem["category"],
          condition: exCondition as SchoolExchangeItem["condition"],
          exchangeType: exType as SchoolExchangeItem["exchangeType"],
          status: "ACTIVE",
          imageUrl: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setExchange((prev) => [newItem, ...prev]);
        setExTitle("");
        setExDesc("");
        setTimeout(() => setMessage(""), 3000);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitIdea(e: React.FormEvent) {
    e.preventDefault();
    if (!ideaTitle) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/community/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: ideaTitle, category: ideaCategory, description: ideaDesc }),
      });
      if (res.ok) {
        setMessage("Идеяңыз әкімшілік қарауына жолданды!");
        const newIdea: SchoolIdea = {
          id: `idea-${Date.now()}`,
          schoolId: "school-default",
          authorProfileId: "me",
          title: ideaTitle,
          description: ideaDesc,
          category: ideaCategory as SchoolIdea["category"],
          status: "IN_REVIEW",
          adminNote: null,
          reviewedBy: null,
          reviewedAt: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setIdeas((prev) => [newIdea, ...prev]);
        setIdeaTitle("");
        setIdeaDesc("");
        setTimeout(() => setMessage(""), 3000);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!anonQuestion) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/community/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: anonQuestion }),
      });
      if (res.ok) {
        setMessage("Анонимді сұрағыңыз қабылданды. Жауап жақын арада жарияланады!");
        const newQ: AnonymousQuestion = {
          id: `q-${Date.now()}`,
          schoolId: "school-default",
          submittedBy: null,
          question: anonQuestion,
          status: "IN_REVIEW",
          answer: null,
          answeredBy: null,
          answeredAt: null,
          visibility: "PUBLIC",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setQuestions((prev) => [newQ, ...prev]);
        setAnonQuestion("");
        setTimeout(() => setMessage(""), 3000);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!repTitle) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/community/facility-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: repTitle,
          roomId: repRoom || null,
          category: repCategory,
          priority: repPriority,
          description: repDesc,
        }),
      });
      if (res.ok) {
        setMessage("Мәселе туралы хабарлама техникалық қызметке жолданды!");
        const newReport: FacilityReport = {
          id: `fr-${Date.now()}`,
          schoolId: "school-default",
          reporterProfileId: "me",
          roomId: repRoom || null,
          title: repTitle,
          description: repDesc,
          category: repCategory as FacilityReport["category"],
          priority: repPriority as FacilityReport["priority"],
          status: "OPEN",
          assignedTo: null,
          resolutionNote: null,
          resolvedAt: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setReports((prev) => [newReport, ...prev]);
        setRepTitle("");
        setRepRoom("");
        setRepDesc("");
        setTimeout(() => setMessage(""), 3000);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      {message && (
        <div style={{ padding: "12px 16px", borderRadius: "8px", background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px" }}>
          <CheckCircle2 size={16} />
          {message}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", borderBottom: "1px solid var(--border, #dbe6e2)", paddingBottom: "12px" }}>
        {[
          { key: "clubs", label: "Үйірмелер", icon: Users, count: clubs.length },
          { key: "lost-found", label: "Табылған заттар", icon: Search, count: lostFound.length },
          { key: "exchange", label: "Зат алмасу", icon: Repeat, count: exchange.length },
          { key: "ideas", label: "Идеялар", icon: Lightbulb, count: ideas.length },
          { key: "questions", label: "Анонимді сұрақтар", icon: HelpCircle, count: questions.length },
          { key: "reports", label: "Мәселе хабарлау", icon: Wrench, count: reports.length },
          { key: "quests", label: "Квесттер", icon: Award, count: quests.length },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as TabKey)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                borderRadius: "8px",
                border: "1px solid",
                borderColor: isActive ? "var(--primary, #246b78)" : "var(--border, #dbe6e2)",
                background: isActive ? "var(--primary, #246b78)" : "var(--card, #ffffff)",
                color: isActive ? "#ffffff" : "var(--foreground, #162c37)",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Icon size={14} />
              {tab.label}
              <span style={{ fontSize: "10px", padding: "1px 6px", borderRadius: "10px", background: isActive ? "rgba(255,255,255,0.2)" : "var(--muted-bg, #f1f5f9)" }}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab: Clubs */}
      {activeTab === "clubs" && (
        <div style={{ display: "grid", gap: "16px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "16px" }}>
            {clubs.map((c) => {
              const isMember = memberships.some((m) => m.clubId === c.id && m.status === "ACTIVE");
              return (
                <div key={c.id} className="demo-panel" style={{ padding: "18px", display: "grid", gap: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <h3 style={{ margin: 0, fontSize: "16px", color: "var(--foreground, #162c37)" }}>{c.name}</h3>
                    <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: isMember ? "#dcfce7" : "#e0f2fe", color: isMember ? "#166534" : "#0369a1", fontWeight: 600 }}>
                      {isMember ? "Мүшесіз" : "Белсенді"}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "13px", color: "var(--muted, #687a7d)", lineHeight: "1.5" }}>{c.description}</p>
                  <div style={{ display: "grid", gap: "6px", fontSize: "12px", color: "var(--foreground, #162c37)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}><Clock size={13} color="#246b78" /> {c.scheduleText}</div>
                    {c.roomId && <div style={{ display: "flex", alignItems: "center", gap: "6px" }}><MapPin size={13} color="#246b78" /> {c.roomId}</div>}
                    {c.capacity && <div style={{ display: "flex", alignItems: "center", gap: "6px" }}><Users size={13} color="#246b78" /> Орын саны: {c.capacity}</div>}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleToggleClub(c.id)}
                    className={isMember ? "button" : "button button-blue"}
                    style={{ width: "100%", minHeight: "34px", fontSize: "12px", marginTop: "4px" }}
                  >
                    {isMember ? "Клубтан шығу" : "Клубқа жазылу"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: Lost & Found */}
      {activeTab === "lost-found" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "20px" }}>
          <div style={{ display: "grid", gap: "12px" }}>
            {lostFound.length === 0 ? (
              <div className="demo-panel" style={{ padding: "32px", textAlign: "center", color: "#687a7d", fontSize: "13px" }}>
                Әзірге табылған заттар хабарландыруы жоқ.
              </div>
            ) : (
              lostFound.map((item) => (
                <div key={item.id} className="demo-panel" style={{ padding: "16px", display: "grid", gap: "8px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h4 style={{ margin: 0, fontSize: "15px" }}>{item.title}</h4>
                    <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: item.status === "OPEN" ? "#fef3c7" : "#dcfce7", color: item.status === "OPEN" ? "#92400e" : "#166534", fontWeight: 600 }}>
                      {item.status === "OPEN" ? "Табылған" : "Иесіне қайтарылған"}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "12px", color: "#687a7d" }}>{item.description}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", fontSize: "11px", color: "#246b78" }}>
                    <span>Орны: <b>{item.location}</b></span>
                    <span>Санаты: <b>{item.category}</b></span>
                    <span>Күні: <b>{new Date(item.reportedAt).toLocaleDateString("kk-KZ")}</b></span>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={(e) => void handleSubmitLostFound(e)} className="demo-panel" style={{ padding: "18px", display: "grid", gap: "10px", height: "fit-content" }}>
            <h4 style={{ margin: "0 0 6px", fontSize: "14px" }}>Табылған затты тіркеу</h4>
            <label style={{ fontSize: "12px" }}>Зат атауы<input type="text" placeholder="Мысалы: Көк сөмке" value={lfTitle} onChange={(e) => setLfTitle(e.target.value)} required /></label>
            <label style={{ fontSize: "12px" }}>Табылған жері<input type="text" placeholder="Мысалы: 2-қабат дәлізі" value={lfLocation} onChange={(e) => setLfLocation(e.target.value)} required /></label>
            <label style={{ fontSize: "12px" }}>Санаты
              <select value={lfCategory} onChange={(e) => setLfCategory(e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }}>
                <option value="CLOTHING">Киім-кешек</option>
                <option value="ELECTRONICS">Электроника</option>
                <option value="BOOKS">Кітап / Дәптер</option>
                <option value="KEYS">Кілттер</option>
                <option value="STATIONERY">Құрал-жабдықтар</option>
                <option value="OTHER">Басқа</option>
              </select>
            </label>
            <label style={{ fontSize: "12px" }}>Сипаттамасы<textarea rows={2} placeholder="Қосымша белгілері..." value={lfDesc} onChange={(e) => setLfDesc(e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }} /></label>
            <button className="button button-blue" type="submit" disabled={submitting} style={{ width: "100%", minHeight: "34px", fontSize: "12px" }}>
              {submitting ? "Қосылуда..." : "Хабарландыру қосу"}
            </button>
          </form>
        </div>
      )}

      {/* Tab: Exchange */}
      {activeTab === "exchange" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "20px" }}>
          <div style={{ display: "grid", gap: "12px" }}>
            {exchange.length === 0 ? (
              <div className="demo-panel" style={{ padding: "32px", textAlign: "center", color: "#687a7d", fontSize: "13px" }}>
                Зат алмасу хабарландырулары әзірге жоқ.
              </div>
            ) : (
              exchange.map((item) => (
                <div key={item.id} className="demo-panel" style={{ padding: "16px", display: "grid", gap: "8px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h4 style={{ margin: 0, fontSize: "15px" }}>{item.title}</h4>
                    <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: item.exchangeType === "GIVE_AWAY" ? "#dcfce7" : "#fef3c7", color: item.exchangeType === "GIVE_AWAY" ? "#166534" : "#92400e", fontWeight: 600 }}>
                      {item.exchangeType === "GIVE_AWAY" ? "Тегін беру" : "Алмасу"}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "12px", color: "#687a7d" }}>{item.description}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", fontSize: "11px", color: "#246b78" }}>
                    <span>Санаты: <b>{item.category}</b></span>
                    <span>Жағдайы: <b>{item.condition}</b></span>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={(e) => void handleSubmitExchange(e)} className="demo-panel" style={{ padding: "18px", display: "grid", gap: "10px", height: "fit-content" }}>
            <h4 style={{ margin: "0 0 6px", fontSize: "14px" }}>Затты жариялау</h4>
            <label style={{ fontSize: "12px" }}>Атауы<input type="text" placeholder="Мысалы: Геометрия оқулығы" value={exTitle} onChange={(e) => setExTitle(e.target.value)} required /></label>
            <label style={{ fontSize: "12px" }}>Түрі
              <select value={exType} onChange={(e) => setExType(e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }}>
                <option value="GIVE_AWAY">Тегін беру (Дар)</option>
                <option value="EXCHANGE">Алмасу (Басқа затқа)</option>
              </select>
            </label>
            <label style={{ fontSize: "12px" }}>Санаты
              <select value={exCategory} onChange={(e) => setExCategory(e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }}>
                <option value="BOOKS">Кітаптар / Оқулықтар</option>
                <option value="UNIFORM">Мектеп формасы</option>
                <option value="STATIONERY">Құрал-жабдықтар</option>
                <option value="SPORTS">Спорт құралдары</option>
                <option value="OTHER">Басқа</option>
              </select>
            </label>
            <label style={{ fontSize: "12px" }}>Жағдайы
              <select value={exCondition} onChange={(e) => setExCondition(e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }}>
                <option value="NEW">Жаңа</option>
                <option value="LIKE_NEW">Өте жақсы</option>
                <option value="GOOD">Жақсы</option>
                <option value="FAIR">Қанағаттанарлық</option>
              </select>
            </label>
            <label style={{ fontSize: "12px" }}>Сипаттамасы<textarea rows={2} placeholder="Байланысу және егжей-тегжейі..." value={exDesc} onChange={(e) => setExDesc(e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }} /></label>
            <button className="button button-blue" type="submit" disabled={submitting} style={{ width: "100%", minHeight: "34px", fontSize: "12px" }}>
              {submitting ? "Жариялануда..." : "Жариялау"}
            </button>
          </form>
        </div>
      )}

      {/* Tab: Ideas */}
      {activeTab === "ideas" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "20px" }}>
          <div style={{ display: "grid", gap: "12px" }}>
            {ideas.map((idea) => (
              <div key={idea.id} className="demo-panel" style={{ padding: "16px", display: "grid", gap: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h4 style={{ margin: 0, fontSize: "15px" }}>{idea.title}</h4>
                  <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: idea.status === "APPROVED" ? "#dcfce7" : idea.status === "IMPLEMENTED" ? "#e0f2fe" : "#fef3c7", color: idea.status === "APPROVED" ? "#166534" : idea.status === "IMPLEMENTED" ? "#0369a1" : "#92400e", fontWeight: 600 }}>
                    {idea.status === "APPROVED" ? "Мақұлданды" : idea.status === "IMPLEMENTED" ? "Енгізілді" : "Қаралуда"}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: "12px", color: "#687a7d" }}>{idea.description}</p>
                {idea.adminNote && (
                  <div style={{ padding: "8px 12px", borderRadius: "6px", background: "#f8fafc", border: "1px solid #e2e8f0", fontSize: "11px", color: "#334155" }}>
                    <b>Әкімшілік жауабы:</b> {idea.adminNote}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={(e) => void handleSubmitIdea(e)} className="demo-panel" style={{ padding: "18px", display: "grid", gap: "10px", height: "fit-content" }}>
            <h4 style={{ margin: "0 0 6px", fontSize: "14px" }}>Мектепке ұсыныс / идея қосу</h4>
            <label style={{ fontSize: "12px" }}>Идея тақырыбы<input type="text" placeholder="Мысалы: Оқу залын кеңейту" value={ideaTitle} onChange={(e) => setIdeaTitle(e.target.value)} required /></label>
            <label style={{ fontSize: "12px" }}>Санаты
              <select value={ideaCategory} onChange={(e) => setIdeaCategory(e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }}>
                <option value="GENERAL">Жалпы</option>
                <option value="TECHNOLOGY">Технология және IT</option>
                <option value="EVENTS">Мектеп іс-шаралары</option>
                <option value="ACADEMIC">Оқу үдерісі</option>
                <option value="FOOD">Асхана мәзірі</option>
              </select>
            </label>
            <label style={{ fontSize: "12px" }}>Сипаттамасы<textarea rows={3} placeholder="Ұсыныстың негіздемесі..." value={ideaDesc} onChange={(e) => setIdeaDesc(e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }} /></label>
            <button className="button button-blue" type="submit" disabled={submitting} style={{ width: "100%", minHeight: "34px", fontSize: "12px" }}>
              {submitting ? "Жолдануда..." : "Идеяны жіберу"}
            </button>
          </form>
        </div>
      )}

      {/* Tab: Questions */}
      {activeTab === "questions" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "20px" }}>
          <div style={{ display: "grid", gap: "12px" }}>
            {questions.map((q) => (
              <div key={q.id} className="demo-panel" style={{ padding: "16px", display: "grid", gap: "8px" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                  <HelpCircle size={16} color="#246b78" style={{ marginTop: "2px", flexShrink: 0 }} />
                  <div>
                    <b style={{ fontSize: "14px", color: "var(--foreground, #162c37)" }}>{q.question}</b>
                  </div>
                </div>
                {q.answer ? (
                  <div style={{ marginLeft: "24px", padding: "10px 14px", borderRadius: "6px", background: "#f0fdf4", border: "1px solid #bbf7d0", fontSize: "12px", color: "#166534" }}>
                    <b>Жауап ({q.answeredBy ?? "Әкімшілік"}):</b> {q.answer}
                  </div>
                ) : (
                  <div style={{ marginLeft: "24px", fontSize: "12px", color: "#92400e" }}>
                    Сұрақ қаралу үстінде...
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={(e) => void handleSubmitQuestion(e)} className="demo-panel" style={{ padding: "18px", display: "grid", gap: "10px", height: "fit-content" }}>
            <h4 style={{ margin: "0 0 6px", fontSize: "14px" }}>Анонимді сұрақ қою</h4>
            <p style={{ margin: 0, fontSize: "11px", color: "#687a7d", lineHeight: "1.5" }}>
              Сұрағыңыз толық құпия түрде мектеп әкімшілігіне жетеді. Жеке деректеріңіз еш жерде көрінбейді.
            </p>
            <label style={{ fontSize: "12px" }}>Сұрағыңыз<textarea rows={4} placeholder="Сұрақты толық жазыңыз..." value={anonQuestion} onChange={(e) => setAnonQuestion(e.target.value)} required style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }} /></label>
            <button className="button button-blue" type="submit" disabled={submitting} style={{ width: "100%", minHeight: "34px", fontSize: "12px" }}>
              {submitting ? "Жіберілуде..." : "Анонимді сұрақты жіберу"}
            </button>
          </form>
        </div>
      )}

      {/* Tab: Reports */}
      {activeTab === "reports" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "20px" }}>
          <div style={{ display: "grid", gap: "12px" }}>
            {reports.map((r) => (
              <div key={r.id} className="demo-panel" style={{ padding: "16px", display: "grid", gap: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h4 style={{ margin: 0, fontSize: "15px" }}>{r.title}</h4>
                  <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: r.status === "RESOLVED" ? "#dcfce7" : r.status === "IN_PROGRESS" ? "#fef3c7" : "#fee2e2", color: r.status === "RESOLVED" ? "#166534" : r.status === "IN_PROGRESS" ? "#92400e" : "#991b1b", fontWeight: 600 }}>
                    {r.status === "RESOLVED" ? "Шешілді" : r.status === "IN_PROGRESS" ? "Орындалуда" : "Ашық"}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: "12px", color: "#687a7d" }}>{r.description}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", fontSize: "11px", color: "#246b78" }}>
                  {r.roomId && <span>Кабинет: <b>{r.roomId}</b></span>}
                  <span>Санаты: <b>{r.category}</b></span>
                  <span>Маңыздылығы: <b>{r.priority}</b></span>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={(e) => void handleSubmitReport(e)} className="demo-panel" style={{ padding: "18px", display: "grid", gap: "10px", height: "fit-content" }}>
            <h4 style={{ margin: "0 0 6px", fontSize: "14px" }}>Мәселе туралы хабарлау</h4>
            <label style={{ fontSize: "12px" }}>Мәселе атауы<input type="text" placeholder="Мысалы: Парта ақауы, жарық жанбайды" value={repTitle} onChange={(e) => setRepTitle(e.target.value)} required /></label>
            <label style={{ fontSize: "12px" }}>Кабинет / Орын<input type="text" placeholder="Мысалы: 204-кабинет" value={repRoom} onChange={(e) => setRepRoom(e.target.value)} /></label>
            <label style={{ fontSize: "12px" }}>Санаты
              <select value={repCategory} onChange={(e) => setRepCategory(e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }}>
                <option value="HARDWARE">Техника / Құрылғылар</option>
                <option value="FURNITURE">Жиһаз / Парта / Орындық</option>
                <option value="ELECTRICAL">Электр / Жарықтандыру</option>
                <option value="CLEANLINESS">Тазалық</option>
                <option value="SAFETY">Қауіпсіздік</option>
                <option value="OTHER">Басқа</option>
              </select>
            </label>
            <label style={{ fontSize: "12px" }}>Шұғылдығы
              <select value={repPriority} onChange={(e) => setRepPriority(e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }}>
                <option value="LOW">Төмен</option>
                <option value="MEDIUM">Орташа</option>
                <option value="HIGH">Жоғары</option>
                <option value="URGENT">Шұғыл</option>
              </select>
            </label>
            <label style={{ fontSize: "12px" }}>Сипаттамасы<textarea rows={2} placeholder="Мәселенің нақты белгілері..." value={repDesc} onChange={(e) => setRepDesc(e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "12px" }} /></label>
            <button className="button button-blue" type="submit" disabled={submitting} style={{ width: "100%", minHeight: "34px", fontSize: "12px" }}>
              {submitting ? "Жолдануда..." : "Хабарлау"}
            </button>
          </form>
        </div>
      )}

      {/* Tab: Quests */}
      {activeTab === "quests" && (
        <div style={{ display: "grid", gap: "16px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
            {quests.map((q) => {
              const sq = studentQuests.find((s) => s.questId === q.id);
              const isCompleted = sq?.status === "COMPLETED";
              return (
                <div key={q.id} className="demo-panel" style={{ padding: "18px", display: "grid", gap: "10px", borderColor: isCompleted ? "#bbf7d0" : undefined, background: isCompleted ? "#f0fdf4" : undefined }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <h4 style={{ margin: 0, fontSize: "15px", color: "var(--foreground, #162c37)" }}>{q.title}</h4>
                    <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: isCompleted ? "#dcfce7" : "#e0f2fe", color: isCompleted ? "#166534" : "#0369a1", fontWeight: 600 }}>
                      {isCompleted ? "Орындалды ✓" : "Қолжетімді"}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "12px", color: "var(--muted, #687a7d)", lineHeight: "1.5" }}>{q.description}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", color: "#246b78" }}>
                    <Award size={13} /> Бэйдж: <b>{q.badgeKey ?? "Бэйдж"}</b>
                  </div>
                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() => void handleCompleteQuest(q.id)}
                      className="button button-blue"
                      style={{ width: "100%", minHeight: "32px", fontSize: "12px", marginTop: "4px" }}
                    >
                      Квестті орындау
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
