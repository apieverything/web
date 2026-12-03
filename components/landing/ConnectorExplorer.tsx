"use client";

import { useRef, useState } from "react";
import { SAMPLES, type ConnectorId } from "@/lib/data";
import { stringifyJson } from "@/lib/json";
import { CopyButton } from "@/components/ui/CopyButton";
import { JsonView } from "@/components/ui/JsonView";

export function ConnectorExplorer() {
  const [active, setActive] = useState<ConnectorId>("instagram");
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = SAMPLES.find((s) => s.id === active) ?? SAMPLES[0]!;

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowDown" ? 1 : -1) + SAMPLES.length) % SAMPLES.length;
    const target = SAMPLES[next];
    if (!target) return;
    setActive(target.id);
    refs.current[next]?.focus();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <div role="tablist" aria-label="Connectors" aria-orientation="vertical" className="flex flex-col gap-3">
        {SAMPLES.map((s, i) => {
          const on = s.id === active;
          return (
            <button
              key={s.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="tab"
              type="button"
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(s.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`rounded-box border p-4 text-left transition-colors ${
                on ? "border-primary bg-primary/10" : "border-base-content/10 bg-base-100 hover:border-base-content/30"
              }`}
            >
              <span className="flex items-center gap-2 font-semibold">
                {s.name}
                <span className="badge badge-success badge-soft badge-sm">ACTIVE</span>
              </span>
              <span className="mt-1 block text-sm text-base-content/65">{s.description}</span>
              <span className="mt-2 block font-mono text-xs text-primary">{s.route}</span>
            </button>
          );
        })}
      </div>

      <div className="code-surface flex min-w-0 flex-col overflow-hidden rounded-box border border-base-content/15">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
          <span className="truncate font-mono text-xs opacity-80">{current.label}</span>
          <CopyButton
            text={() => stringifyJson(current.json)}
            label="copy json"
            className="btn btn-ghost btn-xs text-current"
          />
        </div>
        <pre
          role="tabpanel"
          className="max-h-[26rem] flex-1 overflow-auto p-4 font-mono text-[0.8rem] leading-relaxed"
          aria-live="polite"
        >
          <JsonView value={current.json} />
        </pre>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-2 font-mono text-xs opacity-70">
          <span>{current.note}</span>
          <span className="flex items-center gap-3">
            <span>
              <i className="tok-key">■</i> key
            </span>
            <span>
              <i className="tok-str">■</i> string
            </span>
            <span>
              <i className="tok-num">■</i> number
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
