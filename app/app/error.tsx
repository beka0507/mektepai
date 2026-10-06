"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      className="demo-panel"
      style={{
        margin: "24px 0",
        padding: "24px",
        borderRadius: "10px",
        border: "1px solid var(--line, #e4e7ec)",
        background: "var(--paper, #ffffff)",
      }}
      role="alert"
    >
      <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#b91c1c", marginBottom: "12px" }}>
        <AlertTriangle size={20} />
        <h2 style={{ fontSize: "16px", fontWeight: 600, margin: 0 }}>Ақпаратты жүктеу кезінде қате орын алды</h2>
      </div>
      <p style={{ fontSize: "13px", color: "var(--muted, #667085)", margin: "0 0 16px" }}>
        {error.message || "Жүйелік деректерді өңдеуде күтпеген қате туындады. Қайталап көріңіз немесе басты бетке оралыңыз."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="button button-blue button-small"
        style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
      >
        <RotateCcw size={14} /> Қайталап көру
      </button>
    </div>
  );
}
