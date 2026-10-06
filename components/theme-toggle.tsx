"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

export type ThemePreference = "light" | "dark" | "system";

const THEME_CHANGE_EVENT = "mektepai-theme-change";

function subscribe(callback: () => void) {
  const handleEvent = () => {
    callback();
  };

  window.addEventListener("storage", handleEvent);
  window.addEventListener(THEME_CHANGE_EVENT, handleEvent);

  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", handleEvent);

  return () => {
    window.removeEventListener("storage", handleEvent);
    window.removeEventListener(THEME_CHANGE_EVENT, handleEvent);
    media.removeEventListener("change", handleEvent);
  };
}

function getSnapshot(): ThemePreference {
  if (typeof window === "undefined") return "system";
  const saved = localStorage.getItem("mektepai-theme");
  if (saved === "light" || saved === "dark" || saved === "system") {
    return saved;
  }
  return "system";
}

function getServerSnapshot(): ThemePreference {
  return "system";
}

function applyTheme(pref: ThemePreference) {
  if (typeof window === "undefined") return;
  let resolved: "light" | "dark" = "light";
  if (pref === "system") {
    resolved = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } else {
    resolved = pref;
  }
  document.documentElement.setAttribute("data-theme", resolved);
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function cycleTheme() {
    const next: ThemePreference = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
    localStorage.setItem("mektepai-theme", next);
    applyTheme(next);
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT));
  }

  const label =
    theme === "light"
      ? "Ашық тақырып (Light)"
      : theme === "dark"
      ? "Күңгірт тақырып (Dark)"
      : "Жүйелік тақырып (System)";

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className={className || "theme-toggle-btn"}
      aria-label={`Тақырыпты ауыстыру: қазір ${label}`}
      title={`Тақырып: ${label} (басу арқылы ауыстыру)`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "32px",
        height: "32px",
        borderRadius: "8px",
        border: "1px solid var(--line, #dce4e1)",
        background: "var(--paper, #ffffff)",
        color: "var(--ink, #162c37)",
        cursor: "pointer",
        transition: "background 0.2s, color 0.2s, transform 0.15s",
      }}
    >
      {theme === "light" ? (
        <Sun size={14} />
      ) : theme === "dark" ? (
        <Moon size={14} />
      ) : (
        <Monitor size={14} />
      )}
    </button>
  );
}
