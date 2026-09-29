"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, FileCheck2, Plus, Sparkles } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string; source?: string };
const suggestions = ["Ертең қандай сабақ бар?", "Механикалық қозғалысты түсіндір", "Үй тапсырмам қандай?"];

export function DemoChat() {
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", content: "Сәлем, Ерасыл! Мен демо мектептің көмекшісімін. Кесте, сабақ және мектеп туралы сұрай аласың. Мұнда тек үлгі деректер қолданылады." }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }); }, [messages, loading]);

  async function send(event?: FormEvent<HTMLFormElement>, preset?: string) {
    event?.preventDefault();
    const message = (preset ?? input).trim();
    if (!message || loading) return;
    setMessages((current) => [...current, { role: "user", content: message }]);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      const data: { answer?: string; source?: string; error?: { message?: string } } = await response.json();
      setMessages((current) => [...current, { role: "assistant", content: data.answer ?? data.error?.message ?? "Жауапты алу мүмкін болмады.", source: data.source }]);
    } catch {
      setMessages((current) => [...current, { role: "assistant", content: "Байланыс үзілді. Қайталап көріңіз." }]);
    } finally { setLoading(false); }
  }

  return <section className="chat-page" aria-label="AI көмекші демосы">
    <aside className="chat-history"><button type="button" onClick={() => setMessages([{ role: "assistant", content: "Сәлем! Демо мектеп туралы сұрағыңды қой." }])}><Plus size={14} /> Жаңа әңгіме</button><div className="history-label">СОҢҒЫ ӘҢГІМЕЛЕР</div><div className="history-item">Бүгінгі сабақтар</div><div className="history-label">КӨМЕКШІ РЕЖИМІ</div><button type="button" onClick={() => void send(undefined, "Механикалық қозғалысты түсіндір")}><Sparkles size={14} /> Оқу көмекшісі</button></aside>
    <div className="ai-chat"><div className="ai-chat-head"><b>Мектеп көмекшісі</b><span>Үлгі дерек · Әңгіме сақталмайды</span></div><div className="ai-messages" ref={list} aria-live="polite">{messages.map((message, index) => <div className={`ai-msg ${message.role === "user" ? "ai-msg-user" : ""}`} key={`${index}-${message.role}`}>{message.content}{message.source && <span className="ai-source"><FileCheck2 size={12} /> {message.source}</span>}</div>)}{loading && <div className="ai-loading" role="status">Жауап дайындалып жатыр...</div>}</div><div className="ai-suggestions">{suggestions.map((item) => <button key={item} type="button" disabled={loading} onClick={() => void send(undefined, item)}>{item}</button>)}</div><form className="ai-composer" onSubmit={(event) => void send(event)}><input aria-label="AI көмекшіге сұрақ" placeholder="Сұрағыңды жаз..." value={input} onChange={(event) => setInput(event.target.value)} maxLength={500} /><button type="submit" aria-label="Сұрақты жіберу" disabled={loading || !input.trim()}><ArrowUp size={17} /></button></form><div className="ai-disclaimer">Демо жауаптары үлгі деректерге негізделген. Маңызды ақпаратты мектептен нақтылаңыз.</div></div>
  </section>;
}