"use client";

import { useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Sparkles,
  XCircle
} from "lucide-react";

type QuizQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

type TutorContent = {
  subject: string;
  topic: string;
  explanation: string;
  example: string;
  formula: string;
  problem: string;
  quiz: QuizQuestion[];
};

const subjects = ["Физика", "Математика", "Информатика", "Қазақ тілі"] as const;

const popularTopics: Record<(typeof subjects)[number], string[]> = {
  Физика: ["Ньютонның екінші заңы", "Механикалық қозғалыс", "Архимед күші"],
  Математика: ["Квадраттық теңдеулер", "Пифагор теоремасы", "Тригонометрия"],
  Информатика: ["Python негіздері", "Циклдер мен массивтер", "Алгоритм ұғымы"],
  "Қазақ тілі": ["Сөз таптары", "Жалғаулар мен жұрнақтар", "Сөйлем мүшелері"],
};

export function StudyTutorView() {
  const [selectedSubject, setSelectedSubject] = useState<(typeof subjects)[number]>("Физика");
  const [topicInput, setTopicInput] = useState(popularTopics["Физика"][0]);
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<TutorContent | null>(null);

  // Quiz state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);

  async function handleLoadLesson(topicToLoad?: string) {
    const topic = (topicToLoad ?? topicInput).trim();
    if (!topic || loading) return;

    setLoading(true);
    // Reset quiz
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswerChecked(false);
    setScore(0);
    setQuizCompleted(false);

    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "tutor",
          subject: selectedSubject,
          topic,
          message: `${selectedSubject} бойынша "${topic}" тақырыбын түсіндір`,
        }),
      });

      const data = await response.json();
      if (data.tutorData) {
        setContent(data.tutorData);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  }

  function handleCheckAnswer() {
    if (selectedOption === null || !content) return;
    const currentQ = content.quiz[currentQuestionIndex];
    if (selectedOption === currentQ.answerIndex) {
      setScore((s) => s + 1);
    }
    setIsAnswerChecked(true);
  }

  function handleNextQuestion() {
    if (!content) return;
    if (currentQuestionIndex + 1 < content.quiz.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerChecked(false);
    } else {
      setQuizCompleted(true);
    }
  }

  function handleResetQuiz() {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswerChecked(false);
    setScore(0);
    setQuizCompleted(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* Subject and Topic Selection Card */}
      <section className="demo-panel">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
          <div>
            <h2 style={{ fontSize: "14px", fontWeight: 700, margin: 0 }}>Оқу көмекшісі (AI Study Tutor)</h2>
            <p className="panel-caption" style={{ margin: "4px 0 0" }}>Пәнді және тақырыпты таңдаңыз, AI түсіндіріп, тест ұсынады</p>
          </div>
          <span className="source-chip">
            <Sparkles size={12} /> Жеке оқыту көмекшісі
          </span>
        </div>

        {/* Subjects list */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
          {subjects.map((subj) => {
            const active = selectedSubject === subj;
            return (
              <button
                key={subj}
                type="button"
                onClick={() => {
                  setSelectedSubject(subj);
                  setTopicInput(popularTopics[subj][0]);
                }}
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  border: active ? "1px solid var(--blue)" : "1px solid #dfe5e1",
                  background: active ? "var(--blue)" : "#fff",
                  color: active ? "#fff" : "var(--ink)",
                  fontWeight: 650,
                  fontSize: "11px",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {subj}
              </button>
            );
          })}
        </div>

        {/* Popular Topics Chips */}
        <div style={{ marginBottom: "14px" }}>
          <small style={{ color: "#7a8a88", fontSize: "10px", display: "block", marginBottom: "6px" }}>
            Ұсынылған тақырыптар:
          </small>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {popularTopics[selectedSubject].map((top) => (
              <button
                key={top}
                type="button"
                onClick={() => {
                  setTopicInput(top);
                  handleLoadLesson(top);
                }}
                style={{
                  padding: "5px 11px",
                  borderRadius: "20px",
                  border: "1px solid #dce8e3",
                  background: topicInput === top ? "#edf6f2" : "#fbfdfb",
                  color: "#2f6974",
                  fontSize: "10px",
                  cursor: "pointer",
                }}
              >
                {top}
              </button>
            ))}
          </div>
        </div>

        {/* Topic Input and Fetch Button */}
        <div style={{ display: "flex", gap: "10px" }}>
          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="Өзге тақырып жазыңыз..."
            style={{
              flex: 1,
              height: "40px",
              padding: "0 12px",
              borderRadius: "6px",
              border: "1px solid #dfe5e1",
              fontSize: "11px",
              outline: "none",
            }}
          />
          <button
            type="button"
            disabled={loading || !topicInput.trim()}
            onClick={() => handleLoadLesson()}
            className="button button-blue button-small"
            style={{ cursor: loading ? "wait" : "pointer" }}
          >
            {loading ? <RefreshCw size={13} className="animate-spin" /> : <BookOpen size={14} />}
            <span>Сабақты бастау</span>
          </button>
        </div>
      </section>

      {/* Lesson Content Display */}
      {content && (
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "16px" }}>
          {/* Left Column: 4-Step Explanation */}
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {/* Step 1: Explanation */}
            <section className="demo-panel">
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <span style={{ width: "24px", height: "24px", borderRadius: "6px", background: "#e8f4f1", color: "var(--blue)", display: "grid", placeItems: "center" }}>
                  <BookOpen size={14} />
                </span>
                <h3 style={{ margin: 0, fontSize: "12px", fontWeight: 700 }}>1. Тақырыпты түсіндіру</h3>
              </div>
              <p style={{ margin: 0, fontSize: "11px", lineHeight: "1.8", color: "#45595f" }}>
                {content.explanation}
              </p>
            </section>

            {/* Step 2: Real-life Example */}
            <section className="demo-panel" style={{ background: "#fbfefa" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <span style={{ width: "24px", height: "24px", borderRadius: "6px", background: "#fdf5e6", color: "#b8782a", display: "grid", placeItems: "center" }}>
                  <Lightbulb size={14} />
                </span>
                <h3 style={{ margin: 0, fontSize: "12px", fontWeight: 700 }}>2. Қарапайым мысал</h3>
              </div>
              <p style={{ margin: 0, fontSize: "11px", lineHeight: "1.8", color: "#54686b" }}>
                {content.example}
              </p>
            </section>

            {/* Step 3: Formula or Key Principle */}
            <section className="demo-panel" style={{ borderLeft: "4px solid var(--blue)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <span style={{ width: "24px", height: "24px", borderRadius: "6px", background: "#edf5f3", color: "var(--blue)", display: "grid", placeItems: "center" }}>
                  <Sparkles size={14} />
                </span>
                <h3 style={{ margin: 0, fontSize: "12px", fontWeight: 700 }}>3. Негізгі формула және ереже</h3>
              </div>
              <div style={{ padding: "10px 14px", borderRadius: "6px", background: "#f4f8f6", fontFamily: "monospace", fontSize: "11px", fontWeight: 650, color: "#225660" }}>
                {content.formula}
              </div>
            </section>

            {/* Step 4: Worked Problem */}
            <section className="demo-panel">
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <span style={{ width: "24px", height: "24px", borderRadius: "6px", background: "#edf1f8", color: "#3a689b", display: "grid", placeItems: "center" }}>
                  <HelpCircle size={14} />
                </span>
                <h3 style={{ margin: 0, fontSize: "12px", fontWeight: 700 }}>4. Мысал есеп және шығарылуы</h3>
              </div>
              <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: "11px", lineHeight: "1.7", color: "#485b60" }}>
                {content.problem}
              </pre>
            </section>
          </div>

          {/* Right Column: Interactive Quiz Component */}
          <div>
            <section className="demo-panel" style={{ position: "sticky", top: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ width: "26px", height: "26px", borderRadius: "6px", background: "#e8f4ec", color: "#377b5a", display: "grid", placeItems: "center" }}>
                    <Award size={15} />
                  </span>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "12px", fontWeight: 700 }}>Интерактивті тест (Quiz)</h3>
                    <small style={{ color: "#7a8a88", fontSize: "9px" }}>
                      Сұрақ {currentQuestionIndex + 1} / {content.quiz.length}
                    </small>
                  </div>
                </div>

                <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--blue)" }}>
                  Ұпай: {score}
                </span>
              </div>

              {!quizCompleted ? (
                <div>
                  {/* Progress bar */}
                  <div style={{ height: "4px", background: "#edf1ee", borderRadius: "2px", overflow: "hidden", marginBottom: "14px" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${((currentQuestionIndex + 1) / content.quiz.length) * 100}%`,
                        background: "var(--blue)",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </div>

                  {/* Question */}
                  <p style={{ fontSize: "12px", fontWeight: 650, lineHeight: "1.6", color: "var(--ink)", marginBottom: "14px" }}>
                    {content.quiz[currentQuestionIndex].question}
                  </p>

                  {/* Options A, B, C, D */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
                    {content.quiz[currentQuestionIndex].options.map((opt, idx) => {
                      const letter = ["A", "B", "C", "D"][idx] ?? `${idx + 1}`;
                      const isSelected = selectedOption === idx;
                      const isCorrect = idx === content.quiz[currentQuestionIndex].answerIndex;

                      let border = "1px solid #dfe6e2";
                      let bg = "#fff";
                      let color = "var(--ink)";

                      if (isAnswerChecked) {
                        if (isCorrect) {
                          border = "1px solid #63a87f";
                          bg = "#edf8f2";
                          color = "#246440";
                        } else if (isSelected) {
                          border = "1px solid #de7b6e";
                          bg = "#fdf0ee";
                          color = "#a53728";
                        }
                      } else if (isSelected) {
                        border = "1px solid var(--blue)";
                        bg = "#f0f7f8";
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isAnswerChecked}
                          onClick={() => setSelectedOption(idx)}
                          style={{
                            padding: "10px 12px",
                            borderRadius: "8px",
                            border,
                            background: bg,
                            color,
                            textAlign: "left",
                            fontSize: "11px",
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            cursor: isAnswerChecked ? "default" : "pointer",
                            transition: "all 0.15s ease",
                          }}
                        >
                          <b style={{ width: "20px", height: "20px", borderRadius: "50%", background: "#f0f3f1", display: "grid", placeItems: "center", fontSize: "10px" }}>
                            {letter}
                          </b>
                          <span style={{ flex: 1 }}>{opt}</span>
                          {isAnswerChecked && isCorrect && <CheckCircle2 size={16} color="#377b5a" />}
                          {isAnswerChecked && isSelected && !isCorrect && <XCircle size={16} color="#c24a3a" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Feedback Explanation */}
                  {isAnswerChecked && (
                    <div
                      style={{
                        padding: "10px 12px",
                        borderRadius: "6px",
                        background: selectedOption === content.quiz[currentQuestionIndex].answerIndex ? "#edf8f2" : "#fdf0ee",
                        fontSize: "10px",
                        lineHeight: "1.6",
                        color: selectedOption === content.quiz[currentQuestionIndex].answerIndex ? "#20593b" : "#8f3022",
                        marginBottom: "14px",
                      }}
                    >
                      {content.quiz[currentQuestionIndex].explanation}
                    </div>
                  )}

                  {/* Action Button */}
                  {!isAnswerChecked ? (
                    <button
                      type="button"
                      disabled={selectedOption === null}
                      onClick={handleCheckAnswer}
                      className="button button-blue"
                      style={{ width: "100%", height: "38px", fontSize: "11px" }}
                    >
                      Жауапты тексеру
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="button button-dark"
                      style={{ width: "100%", height: "38px", fontSize: "11px" }}
                    >
                      {currentQuestionIndex + 1 < content.quiz.length ? "Келесі сұрақ" : "Нәтижені көру"} <ChevronRight size={14} />
                    </button>
                  )}
                </div>
              ) : (
                /* Quiz Complete Result View */
                <div style={{ textAlign: "center", padding: "20px 10px" }}>
                  <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#e8f4ec", color: "#377b5a", display: "grid", placeItems: "center", margin: "0 auto 12px" }}>
                    <Award size={24} />
                  </div>
                  <h4 style={{ margin: "0 0 6px", fontSize: "14px", fontWeight: 700 }}>Тест аяқталды!</h4>
                  <p style={{ margin: "0 0 16px", fontSize: "11px", color: "#617477" }}>
                    Сіз {content.quiz.length} сұрақтың <b>{score}</b> сұрағына дұрыс жауап бердіңіз ({Math.round((score / content.quiz.length) * 100)}%).
                  </p>
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="button button-blue button-small"
                    style={{ margin: "0 auto" }}
                  >
                    <RotateCcw size={13} /> Қайтадан тапсыру
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
