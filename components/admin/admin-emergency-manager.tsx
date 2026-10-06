"use client";

import { useState } from "react";
import { AlertOctagon, ShieldAlert } from "lucide-react";
import type { EmergencyAlertState } from "@/services/academic-store";

export function AdminEmergencyManager({
  initialEmergency,
}: {
  initialEmergency: EmergencyAlertState;
}) {
  const [active, setActive] = useState(initialEmergency.active);
  const [title, setTitle] = useState(initialEmergency.title || "Өрт дабылы және эвакуация");
  const [message, setMessage] = useState(
    initialEmergency.message || "Мектеп ғимаратында қауіпсіздік дабылы іске қосылды. Барлық сыныптар эвакуация жоспарымен алаңға жиналсын."
  );
  const [severity, setSeverity] = useState<"IMPORTANT" | "CRITICAL">(initialEmergency.severity || "CRITICAL");
  const [location, setLocation] = useState(initialEmergency.location || "Негізгі оқу корпусы");
  const [instruction, setInstruction] = useState(
    initialEmergency.instruction || "Лифтті қолданбаңыз, жақын маңдағы эвакуациялық шығысқа бағытталыңыз."
  );
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  async function handleToggle(newActiveState: boolean) {
    setLoading(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/emergency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          active: newActiveState,
          title: newActiveState ? title : "Тыныш режим",
          message: newActiveState ? message : "Мектептегі жағдай қалыпты. Төтенше жағдай тіркелген жоқ.",
          severity: newActiveState ? severity : "IMPORTANT",
          location: newActiveState ? location : "Мектеп аумағы",
          instruction: newActiveState ? instruction : "Сабақтар кестеге сай жүргізіледі.",
        }),
      });

      const data = await res.json();
      if (res.ok && data.emergency) {
        setActive(data.emergency.active);
        setStatusMsg(
          newActiveState
            ? "ШҰҒЫЛ ДАБЫЛ ІСКЕ ҚОСЫЛДЫ! Барлық оқушылар, мұғалімдер мен ата-аналарға қызыл баннер көрсетіледі."
            : "Төтенше жағдай режимі тоқтатылды. Мектеп қалыпты оқу процесіне көшті."
        );
      } else {
        setStatusMsg(data.error?.message || "Төтенше режим жаңартылмады.");
      }
    } catch {
      setStatusMsg("Сервермен байланыс қатесі.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {statusMsg && (
        <div
          role="status"
          style={{
            padding: "1rem",
            borderRadius: "8px",
            background: active ? "#ffebee" : "#e8f5e9",
            color: active ? "#b71c1c" : "#1b5e20",
            fontWeight: 600,
            border: `1px solid ${active ? "#ef5350" : "#81c784"}`,
          }}
        >
          {statusMsg}
        </div>
      )}

      <section
        className="demo-panel"
        style={{
          border: active ? "2px solid #d32f2f" : "1px solid var(--border)",
          background: active ? "rgba(244, 67, 54, 0.05)" : undefined,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: active ? "#d32f2f" : undefined }}>
              {active ? <AlertOctagon size={22} color="#d32f2f" /> : <ShieldAlert size={22} color="#246b78" />}
              Emergency Mode (Төтенше жағдайды басқару)
            </h2>
            <p className="panel-caption">
              Күйі: <b>{active ? "БЕЛСЕНДІ ДАБЫЛ РЕЖИМІ (ACTIVE ALERT)" : "ҚАЛЫПТЫ / ТЫНЫШ РЕЖИМ (NORMAL)"}</b>
            </p>
          </div>
          <div>
            {active ? (
              <button
                className="button"
                type="button"
                style={{ background: "#2e7d32", color: "#fff", fontWeight: 700 }}
                onClick={() => void handleToggle(false)}
                disabled={loading}
              >
                {loading ? "Тоқтатылуда..." : "Қалыпты режимге қайтару"}
              </button>
            ) : (
              <button
                className="button"
                type="button"
                style={{ background: "#c62828", color: "#fff", fontWeight: 700 }}
                onClick={() => void handleToggle(true)}
                disabled={loading}
              >
                {loading ? "Қосылуда..." : "ШҰҒЫЛ ДАБЫЛДЫ ІСКЕ ҚОСУ"}
              </button>
            )}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleToggle(true);
          }}
          style={{ display: "grid", gap: "0.75rem", marginTop: "1rem" }}
        >
          <label>
            Дабыл тақырыбы:
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <label>
              Қауіп деңгейі (Severity):
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as "IMPORTANT" | "CRITICAL")}
              >
                <option value="CRITICAL">Критикалық қауіп (CRITICAL)</option>
                <option value="IMPORTANT">Маңызды ескерту (IMPORTANT)</option>
              </select>
            </label>

            <label>
              Оқиға орны (Location):
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </label>
          </div>

          <label>
            Шұғыл хабарлама (Message):
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>

          <label>
            Орындалатын нұсқаулық (Instruction):
            <input
              type="text"
              required
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
            />
          </label>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              className="button button-blue"
              type="submit"
              disabled={loading}
            >
              {loading ? "Жаңартылуда..." : "Параметрлерді сақтау және дабылды жіберу"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
