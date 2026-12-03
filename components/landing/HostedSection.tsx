import Link from "next/link";
import { REPO_URL } from "@/lib/config";
import { IconCheck } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";

const POINTS = [
  "One 16-digit unlock code, rotatable API keys across the group",
  "No user data retained: no email, no history, no identity",
  "Crypto payments; no personal data sold",
  "No personal-data endpoints on the hosted tier",
  "Lightest source first, measured footprint",
] as const;

export function HostedSection() {
  return (
    <Section id="hosted">
      <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          {/* The CI check requires this exact badge: the hosted tier stays PLANNED. */}
          <span className="badge badge-warning badge-soft font-semibold">PLANNED</span>
          <h2 className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Don&apos;t want to
            <br />
            <span className="text-base-content/50">run any of it?</span>
          </h2>
          <p className="mt-5 max-w-xl text-pretty leading-relaxed text-base-content/70">
            A hosted tier under the same banner is on the roadmap: one account and rotatable API keys for every
            connector, no proxies to rent, no anti-bot maintenance, no configuration. It exists to fund development and
            continuity — self-hosting stays free and complete, forever.
          </p>
          <ul className="mt-6 space-y-2.5">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-sm">
                <IconCheck className="mt-0.5 shrink-0 text-success" width={18} height={18} />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm">
            <Link className="link link-primary font-medium" href="/dashboard/">
              Open the dashboard
            </Link>{" "}
            <span className="text-base-content/70">
              — create your account, manage API keys, check your quota and the live API status.
            </span>
          </p>
          <div role="note" className="alert alert-soft mt-5 text-sm">
            <span>
              Not launched — no public instance, no pricing and no payment provider yet. The{" "}
              <a className="link" href={REPO_URL} target="_blank" rel="noopener noreferrer">
                key/quota gateway
              </a>{" "}
              is open source, and the dashboard works against any <code className="font-mono">core</code> instance —
              including one you run yourself. No monthly subscription, ever.
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm" aria-hidden="true">
          <div className="absolute inset-x-6 -bottom-4 h-full rounded-box border border-base-content/10 bg-base-200" />
          <div className="relative aspect-[1.586] rounded-box border border-primary/40 bg-gradient-to-br from-primary/30 via-base-100 to-secondary/20 p-6 shadow-xl shadow-primary/10">
            <div className="flex items-center justify-between text-xs font-semibold tracking-widest">
              <span>API EVERYTHING</span>
              <span className="text-primary">◇</span>
            </div>
            <div className="mt-10 font-mono text-xl tracking-[0.2em] sm:text-2xl">•••• •••• •••• ••••</div>
            <div className="absolute inset-x-6 bottom-5 flex items-center justify-between text-[0.65rem] font-semibold tracking-widest text-base-content/60">
              <span>ACCOUNT UNLOCK CODE</span>
              <span>NO IDENTITY</span>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
