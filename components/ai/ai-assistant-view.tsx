"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  FileCheck2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles
} from "lucide-react";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: string;
  blocked?: boolean;
  actions?: { key: string; label: string; href: string }[];
  timestamp: string;
};

const defaultInitialMessage: ChatMessage = {
  id: "msg-init",
  role: "assistant",
  content: "Сәлем! Мен — MektepAI мектеп көмекшісімін. Сабақ кестесі, үй тапсырмасы, бағалар, мектеп ережелері мен оқу тақырыптары туралы сұрай аласың. Тек расталған мектеп деректеріне негізделіп жауап беремін.",
  source: "MektepAI Сенімді көмекші жүйесі",
  timestamp: "Қазір",
};

const quickPrompts = [
  "Бүгін қандай сабақтарым бар?",
  "Физикадан бүгінгі тақырыпты түсіндір",
  "Менің тапсырмаларымды көрсет",
  "Үй тапсырмасын орындауға көмектес",
  "Менің оқу прогресімді түсіндір",
  "Мектептің форма талабы қандай?",
];

export function AIAssistantView({ role = "STUDENT" }: { role?: "STUDENT" | "TEACHER" | "PARENT" | "DEPUTY" | "DIRECTOR" }) {
  const [messages, setMessages] = useState<ChatMessage[]>([defaultInitialMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function handleSend(event?: FormEvent<HTMLFormElement>, overrideText?: string) {
    event?.preventDefault();
    const query = (overrideText ?? input).trim();
    if (!query || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString("kk", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: query, mode: "assistant", role }),
      });

      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error?.message ?? "Жауапты алу сәтсіз аяқталды.");
      }

      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: "assistant",
        content: data.answer ?? "Ақпарат табылмады.",
        source: data.source,
        blocked: data.blocked,
        actions: data.actions ?? [],
        timestamp: new Date().toLocaleTimeString("kk", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Байланыс орнату мүмкін болмады.";
      setError(message);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleReset() {
    setMessages([
      {
        ...defaultInitialMessage,
        id: `msg-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString("kk", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setError(null);
  }

  return (
    <div className="demo-panel" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column", height: "calc(100vh - 120px)", minHeight: "560px" }}>
      {/* Top Header Bar */}
      <div style={{ padding: "14px 20px", borderBottom: "1px solid #edf0ed", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fbfcfb" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "var(--blue)", color: "#fff", display: "grid", placeItems: "center" }}>
            <Sparkles size={16} />
          </div>
          <div>
            <b style={{ fontSize: "12px", display: "block" }}>MektepAI Мектеп көмекшісі</b>
            <small style={{ color: "#7a8a88", fontSize: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
              <span className="status-dot" style={{ width: "6px", height: "6px" }} />
              Рөл: {role} · Мектептің бірыңғай дерекқоры
            </small>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            type="button"
            onClick={handleReset}
            title="Әңгімені тазарту"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 11px",
              border: "1px solid #e1e7e3",
              borderRadius: "6px",
              background: "#fff",
              fontSize: "10px",
              color: "#617477",
              cursor: "pointer",
            }}
          >
            <RotateCcw size={13} /> Жаңа әңгіме
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div
        ref={listRef}
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
          background: "#fafcfa",
        }}
      >
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: isUser ? "flex-end" : "flex-start",
                maxWidth: "100%",
              }}
            >
              <div
                style={{
                  maxWidth: "82%",
                  padding: "12px 16px",
                  borderRadius: isUser ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                  background: isUser ? "var(--blue)" : "#ffffff",
                  color: isUser ? "#ffffff" : "var(--ink)",
                  boxShadow: isUser ? "none" : "0 2px 8px rgba(0,0,0,0.04)",
                  border: isUser ? "none" : "1px solid #e7ede8",
                  fontSize: "12px",
                  lineHeight: "1.7",
                  whiteSpace: "pre-wrap",
                }}
              >
                {msg.content}

                {/* Source Verification Badge */}
                {!isUser && msg.source && (
                  <div
                    style={{
                      marginTop: "10px",
                      paddingTop: "8px",
                      borderTop: "1px solid #f0f3f1",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "10px",
                      color: msg.blocked ? "#c25746" : "#447867",
                      fontWeight: 550,
                    }}
                  >
                    <FileCheck2 size={13} />
                    <span>Дереккөз: {msg.source}</span>
                  </div>
                )}

                {/* Contextual Action Chips */}
                {!isUser && msg.actions && msg.actions.length > 0 && (
                  <div style={{ marginTop: "10px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {msg.actions.map((act) => (
                      <Link
                        key={act.key}
                        href={act.href}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          padding: "5px 10px",
                          borderRadius: "6px",
                          background: "#eef5f1",
                          color: "#286772",
                          fontSize: "10px",
                          fontWeight: 600,
                          border: "1px solid #d9e6e0",
                        }}
                      >
                        {act.label} <ArrowRight size={11} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <span style={{ fontSize: "9px", color: "#9daaa7", marginTop: "4px", paddingInline: "4px" }}>
                {msg.timestamp}
              </span>
            </div>
          );
        })}

        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#6e8280", fontSize: "11px", padding: "8px 12px" }}>
            <RefreshCw size={13} className="animate-spin" />
            <span>AI мектеп деректерінен іздеп, жауап дайындап жатыр...</span>
          </div>
        )}

        {error && (
          <div style={{ padding: "10px 14px", borderRadius: "8px", background: "#fdf2f0", color: "#a84534", fontSize: "11px", border: "1px solid #f7d5cf", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span>Қате: {error}</span>
            <button type="button" onClick={() => handleSend(undefined, messages[messages.length - 1]?.content)} style={{ background: "transparent", border: "none", color: "#a84534", textDecoration: "underline", cursor: "pointer", fontSize: "11px" }}>
              Қайталау
            </button>
          </div>
        )}
      </div>

      {/* Quick Prompts Bar */}
      <div style={{ padding: "8px 16px", background: "#f8fbf9", borderTop: "1px solid #edf0ed", display: "flex", gap: "8px", overflowX: "auto", scrollbarWidth: "none" }}>
        {quickPrompts.map((p) => (
          <button
            key={p}
            type="button"
            disabled={loading}
            onClick={() => handleSend(undefined, p)}
            style={{
              whiteSpace: "nowrap",
              padding: "6px 12px",
              borderRadius: "20px",
              border: "1px solid #e1ebe5",
              background: "#fff",
              fontSize: "10px",
              color: "#4e676b",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={handleSend}
        style={{
          padding: "12px 16px",
          background: "#fff",
          borderTop: "1px solid #edf0ed",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Сұрағыңды қазақша жаз (мысалы: Ертең сабақ кестем қандай?)..."
          maxLength={500}
          disabled={loading}
          style={{
            flex: 1,
            height: "44px",
            padding: "0 14px",
            borderRadius: "8px",
            border: "1px solid #dfe6e2",
            fontSize: "12px",
            color: "var(--ink)",
            outline: "none",
            background: "#fafcfa",
          }}
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "8px",
            background: loading || !input.trim() ? "#dce5e1" : "var(--blue)",
            color: "#fff",
            border: "none",
            display: "grid",
            placeItems: "center",
            cursor: loading || !input.trim() ? "not-allowed" : "pointer",
            transition: "background 0.2s",
          }}
          aria-label="Сұрақты жіберу"
        >
          <ArrowUp size={18} />
        </button>
      </form>

      {/* Footer Trust Disclaimer */}
      <div style={{ padding: "6px 16px 10px", background: "#fff", fontSize: "9px", color: "#8d9e9b", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
        <ShieldCheck size={11} color="#538575" />
        <span>Жауаптар тек рұқсат берілген мектеп деректеріне негізделеді. Жеке деректер қорғалған.</span>
      </div>
    </div>
  );
}
