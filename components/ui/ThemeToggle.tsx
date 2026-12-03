"use client";

import { useSyncExternalStore } from "react";
import { IconMoon, IconSun } from "./Icons";

type Theme = "aedark" | "aelight";
const KEY = "ae_theme";

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot(): Theme {
  return document.documentElement.getAttribute("data-theme") === "aelight" ? "aelight" : "aedark";
}

function getServerSnapshot(): Theme {
  return "aedark";
}

function setTheme(next: Theme) {
  document.documentElement.setAttribute("data-theme", next);
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    /* storage blocked */
  }
  listeners.forEach((l) => l());
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const next: Theme = theme === "aedark" ? "aelight" : "aedark";
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm btn-square"
      onClick={() => setTheme(next)}
      aria-label={theme === "aedark" ? "Switch to light theme" : "Switch to dark theme"}
      title={theme === "aedark" ? "Light theme" : "Dark theme"}
    >
      {theme === "aedark" ? <IconSun width={18} height={18} /> : <IconMoon width={18} height={18} />}
    </button>
  );
}

/** Inline, dependency-free script that applies the saved/system theme before first paint. */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${KEY}");if(t!=="aedark"&&t!=="aelight"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"aelight":"aedark"}document.documentElement.setAttribute("data-theme",t)}catch(e){document.documentElement.setAttribute("data-theme","aedark")}})();`;
