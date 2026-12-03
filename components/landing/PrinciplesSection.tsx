import Image from "next/image";
import { CONNECTORS_URL, DOCS_URL, REPO_URL } from "@/lib/config";
import { IconExternal } from "@/components/ui/Icons";
import { Section, SectionHead } from "@/components/ui/Section";

const PRINCIPLES = [
  "Open source, MIT, and always will be — even under pressure.",
  "Self-hostable: the full feature set runs without us.",
  "Transparent: sources, selectors and fallbacks are in the repo.",
  "Respectful of data: nothing retained by default.",
  "No mandatory intermediary service. Ever.",
] as const;

const LINKS = [
  { href: CONNECTORS_URL, label: "connectors" },
  { href: REPO_URL, label: "core" },
  { href: DOCS_URL, label: "docs" },
] as const;

export function PrinciplesSection() {
  return (
    <Section id="principles" alt>
      <SectionHead eyebrow="Principles" title="Built for" muted="user sovereignty." />
      <div className="grid gap-10 lg:grid-cols-2">
        <ul className="space-y-3">
          {PRINCIPLES.map((p, i) => (
            <li key={p} className="flex gap-4 rounded-box border border-base-content/10 bg-base-100 p-4">
              <span className="font-mono text-sm text-primary tabular">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-sm leading-relaxed">{p}</span>
            </li>
          ))}
        </ul>

        <div className="overflow-hidden rounded-box border border-base-content/10 bg-base-100">
          <Image src="/banner.jpg" alt="The API Everything banner" width={500} height={281} className="h-auto w-full" />
          <div className="space-y-3 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">The organization</p>
            <p className="text-sm leading-relaxed text-base-content/70">
              An open-source organization building the access layer that paid providers never shipped. Connectors, docs
              and the gateway live in separate repositories so each can be forked, mirrored and kept alive
              independently.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-sm">
              {LINKS.map((l) => (
                <a
                  key={l.label}
                  className="link link-primary inline-flex items-center gap-1.5"
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {l.label} <IconExternal />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
