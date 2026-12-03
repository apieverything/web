"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";

interface CopyButtonProps {
  /** Text to copy, or a function resolved at click time. */
  text: string | (() => string);
  label?: string;
  className?: string;
  disabled?: boolean;
}

type State = "idle" | "done" | "failed";

export function CopyButton({ text, label = "Copy", className = "btn btn-ghost btn-xs", disabled }: CopyButtonProps) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  async function onClick() {
    const value = typeof text === "function" ? text() : text;
    const ok = await copyText(value);
    setState(ok ? "done" : "failed");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1500);
  }

  return (
    <button type="button" className={className} onClick={onClick} disabled={disabled} aria-live="polite">
      {state === "done" ? "Copied ✓" : state === "failed" ? "Select manually" : label}
    </button>
  );
}
