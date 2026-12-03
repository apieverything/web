"use client";

import { useState } from "react";
import { RUNS, type RunId } from "@/lib/data";
import { CopyButton } from "@/components/ui/CopyButton";
import { ShellView } from "@/components/ui/JsonView";
import { Section, SectionHead } from "@/components/ui/Section";

const MINI = [
  {
    title: "Ports",
    body: "Each connector listens on its own port (3000 by default). Change PORT in .env to run several at once.",
  },
  {
    title: "Hot reload",
    body: "Ctrl+R reloads the entire configuration in place. Ctrl+C stops cleanly. Disabled automatically when not in a TTY.",
  },
  {
    title: "Secrets",
    body: ".env stays local and gitignored. Credentials are redacted in every log and API response. A 16-digit unlock code opens an account; rotatable ae_… API keys gate the calls.",
  },
] as const;

const ORDER: RunId[] = ["docker", "node", "check"];

export function SelfHostSection() {
  const [run, setRun] = useState<RunId>("docker");

  return (
    <Section id="run" alt>
      <SectionHead
        eyebrow="Self-host"
        title="Three commands."
        muted="No sign-up."
        lede="Node 22+ or Docker. No framework to learn on the connector side, no external service to register with."
      />

      <div className="code-surface overflow-hidden rounded-box border border-base-content/15">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2">
          <div role="tablist" aria-label="Install method" className="tabs tabs-box tabs-sm bg-transparent">
            {ORDER.map((id) => (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={run === id}
                className={`tab ${run === id ? "tab-active" : ""}`}
                onClick={() => setRun(id)}
              >
                {RUNS[id].label}
              </button>
            ))}
          </div>
          <CopyButton text={RUNS[run].code} label="copy commands" className="btn btn-ghost btn-xs text-current" />
        </div>
        <pre className="overflow-x-auto p-5 font-mono text-[0.82rem] leading-relaxed">
          <code>
            <ShellView text={RUNS[run].code} />
          </code>
        </pre>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {MINI.map((m) => (
          <div key={m.title} className="rounded-box border border-base-content/10 bg-base-100 p-5">
            <h3 className="text-sm font-semibold text-primary">{m.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-base-content/70">{m.body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
