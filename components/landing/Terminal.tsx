"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SAMPLES } from "@/lib/data";
import { CopyButton } from "@/components/ui/CopyButton";
import { JsonView } from "@/components/ui/JsonView";

const TYPE_SPEED_MS = 20;
const REVEAL_DELAY_MS = 220;
const HOLD_MS = 4600;

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function Terminal() {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [showOut, setShowOut] = useState(false);
  const [paused, setPaused] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const sample = SAMPLES[index] ?? SAMPLES[0]!;

  // With reduced motion nothing is animated: show the full command and response.
  const shownCmd = reduced ? sample.cmd : typed;
  const outVisible = reduced || showOut;

  /** Switch connector and reset the animation state in one batch (not from an effect). */
  const go = useCallback((next: number) => {
    setIndex((next + SAMPLES.length) % SAMPLES.length);
    setTyped("");
    setShowOut(false);
  }, []);

  // Type the command, then reveal the response. Depends only on the connector,
  // so hovering (pause) never restarts the typing.
  useEffect(() => {
    if (reduced) return;
    const cmd = sample.cmd;
    let i = 0;
    let reveal: number | undefined;
    const interval = window.setInterval(() => {
      i += 1;
      setTyped(cmd.slice(0, i));
      if (i >= cmd.length) {
        window.clearInterval(interval);
        reveal = window.setTimeout(() => setShowOut(true), REVEAL_DELAY_MS);
      }
    }, TYPE_SPEED_MS);
    return () => {
      window.clearInterval(interval);
      if (reveal !== undefined) window.clearTimeout(reveal);
    };
  }, [index, reduced, sample.cmd]);

  // Auto-advance once the response has been shown, unless the user is interacting.
  useEffect(() => {
    if (reduced || paused || !showOut) return;
    const t = window.setTimeout(() => go(index + 1), HOLD_MS);
    return () => window.clearTimeout(t);
  }, [reduced, paused, showOut, index, go]);

  function select(next: number) {
    setPaused(true);
    go(next);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + SAMPLES.length) % SAMPLES.length;
    select(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div
      className="code-surface overflow-hidden rounded-box border border-base-content/15 shadow-2xl shadow-primary/10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
    >
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="size-2.5 rounded-full bg-error/70" />
          <i className="size-2.5 rounded-full bg-warning/70" />
          <i className="size-2.5 rounded-full bg-success/70" />
        </span>
        <span className="flex-1 truncate font-mono text-xs opacity-60">api-everything — live</span>
        <CopyButton text={() => sample.cmd} label="copy" className="btn btn-ghost btn-xs text-current" />
      </div>

      <div className="min-h-[21rem] space-y-3 p-4 font-mono text-[0.8rem] leading-relaxed">
        <div>
          <span className="tok-str">you@localhost</span>
          <span className="tok-dim">:~$</span> <span>{shownCmd}</span>
          <span className="caret" aria-hidden="true" />
        </div>
        <pre
          className={`max-h-72 overflow-auto whitespace-pre-wrap break-words transition-opacity duration-300 ${outVisible ? "opacity-100" : "opacity-0"}`}
          aria-live="polite"
        >
          {outVisible && <JsonView value={sample.json} />}
        </pre>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/10 px-3 py-2">
        <div role="tablist" aria-label="Connectors" className="flex flex-wrap gap-1" onKeyDown={onKeyDown}>
          {SAMPLES.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              type="button"
              aria-selected={i === index}
              tabIndex={i === index ? 0 : -1}
              onClick={() => select(i)}
              className={`btn btn-xs font-mono ${i === index ? "btn-primary" : "btn-ghost text-current"}`}
            >
              {s.id}
            </button>
          ))}
        </div>
        <span className="hidden items-center gap-2 font-mono text-xs sm:flex">
          <span className="inline-block size-2 animate-pulse rounded-full bg-success" aria-hidden="true" />
          200 OK
        </span>
      </div>
    </div>
  );
}
