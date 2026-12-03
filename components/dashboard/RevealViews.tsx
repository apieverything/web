"use client";

import { useState } from "react";
import { downloadText } from "@/lib/clipboard";
import { REPO_URL } from "@/lib/config";
import { formatUnlockCode } from "@/lib/format";
import type { Message } from "@/lib/remote";
import { BusyButton, Notice } from "@/components/ui/Feedback";
import { CopyButton } from "@/components/ui/CopyButton";

function ViewHead({ kicker, title, children }: { kicker: string; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">{kicker}</p>
      <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-4 text-pretty leading-relaxed text-base-content/70">{children}</p>
    </div>
  );
}

function MetaStrip({ items }: { items: ReadonlyArray<readonly [string, string]> }) {
  return (
    <div className="stats stats-vertical mt-5 w-full border border-base-content/10 bg-base-100 sm:stats-horizontal">
      {items.map(([k, v]) => (
        <div key={k} className="stat px-5 py-3">
          <div className="stat-title text-xs uppercase tracking-wider">{k}</div>
          <div className="stat-value text-lg font-semibold">{v}</div>
        </div>
      ))}
    </div>
  );
}

/* ---------- STEP 1: 16-digit unlock code ---------- */

interface UnlockRevealProps {
  code: string;
  credits: number;
  onContinue: () => Promise<Message | null>;
}

export function UnlockReveal({ code, credits, onContinue }: UnlockRevealProps) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  async function go() {
    setBusy(true);
    setMessage(null);
    const result = await onContinue();
    setBusy(false);
    setMessage(result);
  }

  return (
    <section>
      <ViewHead
        kicker="Step 01 / Save it"
        title={
          <>
            This opens
            <br />
            your account.
          </>
        }
      >
        This is the <strong className="text-base-content">only time</strong> you&apos;ll see your 16-digit unlock code.
        Copy it, download it, put it in your password manager. We store only its SHA-256 hash — there is no recovery.
      </ViewHead>

      <div className="card card-border border-primary/40 bg-base-100">
        <div className="card-body gap-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-base-content/60">
            Your 16-digit unlock code
          </h2>
          <div
            className="tabular break-all rounded-field bg-base-200 px-5 py-6 text-center font-mono text-2xl tracking-[0.12em] sm:text-4xl"
            aria-live="polite"
          >
            {formatUnlockCode(code)}
          </div>
          <div role="alert" className="alert alert-warning alert-soft text-sm">
            <span>
              <strong>This is NOT an API key.</strong> Never paste it into <code className="font-mono">X-API-Key</code>,
              a script, a CI secret or a screenshot of your code. It only unlocks your account — where you create real
              API keys you can rotate.
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            <CopyButton text={code} label="Copy code" className="btn btn-primary" />
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                downloadText(
                  `API Everything — your 16-digit UNLOCK CODE\n\n${code}\n\n` +
                    `This code OPENS your account (X-Unlock-Code). It is NOT an API key.\n` +
                    `Save it: shown once, cannot be recovered.\n` +
                    `Unlock your account to create rotatable API keys (X-API-Key).\n` +
                    `Model: PayAsYouGo · No subscription · No expiry\n` +
                    `Docs: ${REPO_URL}\n`,
                  "api-everything-unlock-code.txt",
                )
              }
            >
              Download .txt
            </button>
          </div>
          <MetaStrip
            items={[
              ["Starter credits", String(credits)],
              ["Expiry", "Never"],
              ["Model", "PayAsYouGo"],
            ]}
          />
        </div>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-box border border-base-content/10 bg-base-100 p-4">
        <input
          id="savedCheck"
          type="checkbox"
          className="checkbox checkbox-primary mt-0.5"
          checked={saved}
          onChange={(e) => setSaved(e.target.checked)}
        />
        <span className="text-sm">
          <strong>I have saved this unlock code.</strong> I understand it cannot be recovered and is not an API key.
        </span>
      </label>
      <BusyButton
        busy={busy}
        busyLabel="Creating key…"
        className="btn btn-primary btn-block mt-4"
        disabled={!saved}
        onClick={go}
      >
        Unlock my account <span aria-hidden="true">↗</span>
      </BusyButton>
      <Notice message={message} />
    </section>
  );
}

/* ---------- STEP 2: rotatable API key ---------- */

interface ApiKeyRevealProps {
  apiKey: string;
  reason: string;
  onDone: () => void;
}

export function ApiKeyReveal({ apiKey, reason, onDone }: ApiKeyRevealProps) {
  const [saved, setSaved] = useState(false);

  return (
    <section>
      <ViewHead
        kicker="Step 02 / Your API key"
        title={
          <>
            Use this
            <br />
            in your code.
          </>
        }
      >
        This is your <strong className="text-base-content">API key</strong>. Send it in{" "}
        <code className="font-mono">X-API-Key</code>. Unlike the unlock code, it is disposable: create more, reset it or
        revoke it from your dashboard without losing your credits or your account.
      </ViewHead>

      <div className="card card-border border-primary/40 bg-base-100">
        <div className="card-body gap-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-base-content/60">
            Your API key{" "}
            <span className="font-normal normal-case tracking-normal text-base-content/45">· {reason}</span>
          </h2>
          <div
            className="break-all rounded-field bg-base-200 px-5 py-6 text-center font-mono text-base sm:text-lg"
            aria-live="polite"
          >
            {apiKey}
          </div>
          <div role="alert" className="alert alert-success alert-soft text-sm">
            <span>
              <strong>Shown once.</strong> Save it now — but don&apos;t panic if it leaks: create or reset a key
              anytime. Only this key stops working; your unlock code and your credits stay put.
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            <CopyButton text={apiKey} label="Copy API key" className="btn btn-primary" />
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                downloadText(
                  `API Everything — your API key\n\n${apiKey}\n\n` +
                    `Use it in the X-API-Key header. Shown once.\n` +
                    `Create / reset / revoke keys from your dashboard without losing credits.\n` +
                    `Your 16-digit unlock code is different — never send it as X-API-Key.\n` +
                    `Docs: ${REPO_URL}\n`,
                  "api-everything-api-key.txt",
                )
              }
            >
              Download .txt
            </button>
          </div>
          <MetaStrip
            items={[
              ["Used in", "X-API-Key"],
              ["Format", "ae_…"],
              ["Rotatable", "Yes"],
            ]}
          />
        </div>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-box border border-base-content/10 bg-base-100 p-4">
        <input
          id="apiKeySaved"
          type="checkbox"
          className="checkbox checkbox-primary mt-0.5"
          checked={saved}
          onChange={(e) => setSaved(e.target.checked)}
        />
        <span className="text-sm">
          <strong>I have saved this API key.</strong> I know I can create or reset keys from the dashboard.
        </span>
      </label>
      <button type="button" className="btn btn-primary btn-block mt-4" disabled={!saved} onClick={onDone}>
        Go to dashboard <span aria-hidden="true">↗</span>
      </button>
    </section>
  );
}
