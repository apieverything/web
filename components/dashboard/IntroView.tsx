"use client";

import { useState } from "react";
import { REPO_URL, STARTER_CREDITS } from "@/lib/config";
import { cleanUnlockCode } from "@/lib/format";
import { api, explicitGateway, normalizeGateway, resolveGateway } from "@/lib/gateway";
import { storage } from "@/lib/storage";
import { errorMessage, type Message } from "@/lib/remote";
import type { SignupResponse } from "@/lib/types";
import { BusyButton, Notice } from "@/components/ui/Feedback";
import { IconExternal } from "@/components/ui/Icons";
import { useExplicitGateway } from "@/hooks/useStore";

interface IntroViewProps {
  remember: boolean;
  onRememberChange: (value: boolean) => void;
  onCreated: (code: string, credits: number) => void;
  onUnlocked: (code: string) => void;
}

const STEPS = [
  <>
    Create your account. Save the <strong>16-digit unlock code</strong> — shown once, it is <strong>not</strong> an API
    key.
  </>,
  <>
    Unlock the account and create an <strong>API key</strong> (<code className="font-mono">ae_…</code>) for{" "}
    <code className="font-mono">X-API-Key</code>. Create, reset or revoke keys anytime.
  </>,
  <>
    Start with <strong>{STARTER_CREDITS} credits</strong>. Top up only when you need to, with a prepaid voucher.{" "}
    <strong>PayAsYouGo</strong>.
  </>,
];

export function IntroView({ remember, onRememberChange, onCreated, onUnlocked }: IntroViewProps) {
  const savedGateway = useExplicitGateway();
  const [gatewayDraft, setGatewayDraft] = useState<string | null>(null);
  const gatewayValue = gatewayDraft ?? savedGateway;

  const [unlockInput, setUnlockInput] = useState("");
  const [creating, setCreating] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [createMsg, setCreateMsg] = useState<Message | null>(null);
  const [unlockMsg, setUnlockMsg] = useState<Message | null>(null);

  /** Persist a typed gateway URL (if any) and return the gateway to use. */
  function ensureGateway(): string | null {
    const typed = gatewayValue.trim();
    if (typed) {
      const normalized = normalizeGateway(typed);
      if (normalized) {
        storage.setGateway(normalized);
        return normalized;
      }
      return null;
    }
    return resolveGateway();
  }

  async function create() {
    const gw = ensureGateway();
    if (!gw) {
      setCreateMsg({
        kind: "err",
        text: "Enter a Gateway URL first (e.g. http://localhost:9000) to create an account. The hosted service is not launched yet — see the notice above.",
      });
      return;
    }
    setCreating(true);
    setCreateMsg(null);
    try {
      const result = await api<SignupResponse>("POST", "/v1/signup");
      if (!result?.unlockCode) throw new Error("The gateway did not return an unlock code.");
      onCreated(String(result.unlockCode), result.credits ?? STARTER_CREDITS);
    } catch (e) {
      setCreateMsg({ kind: "err", text: errorMessage(e) });
    } finally {
      setCreating(false);
    }
  }

  async function unlock() {
    const code = cleanUnlockCode(unlockInput);
    if (code.length !== 16) {
      setUnlockMsg({ kind: "err", text: "Enter the 16 digits of your unlock code." });
      return;
    }
    if (!ensureGateway()) {
      setUnlockMsg({ kind: "err", text: "Enter a Gateway URL first." });
      return;
    }
    setUnlocking(true);
    setUnlockMsg(null);
    try {
      await api("POST", "/v1/unlock", { unlockCode: code, body: { unlockCode: code } });
      onUnlocked(code);
    } catch (e) {
      setUnlockMsg({ kind: "err", text: errorMessage(e) });
    } finally {
      setUnlocking(false);
    }
  }

  return (
    <section>
      <div className="mb-10 max-w-2xl">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your account</p>
        <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          One account.
          <br />
          No identity.
        </h1>
        <p className="mt-4 text-pretty leading-relaxed text-base-content/70">
          No email, no password, no subscription. A <strong className="text-base-content">16-digit unlock code</strong>{" "}
          opens your account. Inside it you create <strong className="text-base-content">rotatable API keys</strong> —
          those are what your code actually uses. We store only hashes.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card card-border border-primary/30 bg-base-100">
          <div className="card-body gap-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-base-content/60">How it works</h2>
            <ul className="steps steps-vertical">
              {STEPS.map((s, i) => (
                <li key={i} className="step step-primary text-left text-sm">
                  <span className="ml-2 block text-left leading-relaxed">{s}</span>
                </li>
              ))}
            </ul>
            <div className="alert alert-soft alert-info text-sm">
              <div>
                <span className="badge badge-info badge-sm font-semibold">PAY AS YOU GO</span>
                <p className="mt-2 leading-relaxed">
                  No monthly subscription. Credits never reset on a calendar date. A failed request is never charged.
                  You are in control of when — and whether — you pay.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card card-border bg-base-100">
          <div className="card-body gap-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-base-content/60">
              Create your account
            </h2>
            <p className="text-sm text-base-content/70">
              We return a 16-digit unlock code, once. It opens your account; API keys are created afterwards.
            </p>

            <label className="form-control w-full">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-base-content/60">
                Gateway URL{" "}
                <em className="font-normal normal-case tracking-normal">
                  (advanced — leave blank to use the configured one)
                </em>
              </span>
              <input
                id="gatewayInput"
                type="url"
                className="input w-full"
                placeholder="https://api.example.com"
                spellCheck={false}
                autoComplete="off"
                value={gatewayValue}
                onChange={(e) => setGatewayDraft(e.target.value)}
              />
            </label>

            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <input
                id="rememberCheck"
                type="checkbox"
                className="checkbox checkbox-sm checkbox-primary"
                checked={remember}
                onChange={(e) => onRememberChange(e.target.checked)}
              />
              <span>Remember this account on this device</span>
            </label>

            <BusyButton busy={creating} busyLabel="Creating…" className="btn btn-primary btn-block" onClick={create}>
              Create my account <span aria-hidden="true">↗</span>
            </BusyButton>
            <Notice message={createMsg} />

            <div className="divider my-0 text-xs uppercase tracking-wider text-base-content/50">
              Already have a code?
            </div>

            <label className="form-control w-full">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-base-content/60">
                16-digit unlock code
              </span>
              <input
                id="unlockInput"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{16}"
                maxLength={19}
                className="input w-full font-mono tracking-widest"
                placeholder="0000 0000 0000 0000"
                spellCheck={false}
                autoComplete="off"
                value={unlockInput}
                onChange={(e) => setUnlockInput(e.target.value)}
              />
            </label>
            <BusyButton busy={unlocking} busyLabel="Unlocking…" className="btn btn-outline btn-block" onClick={unlock}>
              Unlock my account <span aria-hidden="true">↗</span>
            </BusyButton>
            <Notice message={unlockMsg} />

            <p className="text-xs leading-relaxed text-base-content/55">
              No identity is collected. Rate-limited to a few accounts per network per hour to prevent abuse.{" "}
              <a
                className="link inline-flex items-center gap-1"
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Read the code <IconExternal />
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Re-exported so the orchestrator can reset the field state consistently. */
export { explicitGateway };
