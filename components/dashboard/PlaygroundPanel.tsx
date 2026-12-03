"use client";

import { useState } from "react";
import { resolveGateway } from "@/lib/gateway";
import { stringifyJson } from "@/lib/json";
import { PRESETS, cacheTone, chargedCredits, statusWord, type Tone } from "@/lib/playground";
import { looksLikeUnlockCode } from "@/lib/storage";
import { errorMessage, type Message } from "@/lib/remote";
import { CopyButton } from "@/components/ui/CopyButton";
import { BusyButton, Notice, PanelTitle } from "@/components/ui/Feedback";
import { JsonView } from "@/components/ui/JsonView";

interface PlaygroundPanelProps {
  /** Key minted/rotated in this session (pre-fills the field). */
  storedApiKey: string | null;
  unlockCode: string | null;
  onAccounting: (
    credits: number | null,
    rateRemaining: string | null,
    usagePayload?: { credits?: number; rateLimitRemaining?: number | string },
  ) => void;
}

interface PillState {
  text: string;
  tone: Tone;
}

const TONE_CLASS: Record<Tone, string> = {
  ok: "badge-success",
  warn: "badge-warning",
  err: "badge-error",
  info: "badge-info",
  neutral: "badge-neutral",
};

function Pill({ id, pill }: { id: string; pill: PillState }) {
  return (
    <span id={id} className={`badge badge-soft font-mono text-xs ${TONE_CLASS[pill.tone]}`}>
      {pill.text}
    </span>
  );
}

const INITIAL_OUTPUT = { hint: "Select a preset or edit the path, then click Send request." };

export function PlaygroundPanel({ storedApiKey, unlockCode, onAccounting }: PlaygroundPanelProps) {
  const first = PRESETS[0]!.value;
  const [path, setPath] = useState(first);
  /** `null` = the user has not typed a key: fall back to the stored one. */
  const [keyDraft, setKeyDraft] = useState<string | null>(null);
  const [noCache, setNoCache] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Message | null>(null);

  const [status, setStatus] = useState<PillState>({ text: "READY", tone: "neutral" });
  const [cache, setCache] = useState<PillState>({ text: "CACHE: —", tone: "neutral" });
  const [cost, setCost] = useState<PillState>({ text: "0 cr · uncharged", tone: "neutral" });
  const [latency, setLatency] = useState("— ms");
  const [reqLine, setReqLine] = useState(`GET ${first}`);
  const [metaFoot, setMetaFoot] = useState("failed or 4xx/5xx responses cost 0 cr");
  const [output, setOutput] = useState<{ json: unknown } | { text: string }>({ json: INITIAL_OUTPUT });

  const apiKey = keyDraft ?? storedApiKey ?? "";
  const typedKey = apiKey.trim();
  const blocked = looksLikeUnlockCode(typedKey, unlockCode);

  const rawText = "json" in output ? stringifyJson(output.json) : output.text;
  const presetValue = PRESETS.some((p) => p.value === path.trim()) ? path.trim() : "";

  let hint: { text: string; cls: string };
  if (blocked) {
    hint = {
      text: "Blocked: this looks like a 16-digit account unlock code. Never use it as X-API-Key — paste or mint an ae_… key.",
      cls: "text-error",
    };
  } else if (typedKey) {
    hint = { text: "Ready — sent in X-API-Key to your configured gateway.", cls: "text-success" };
  } else if (unlockCode && !storedApiKey) {
    hint = {
      text: "Unlocked an existing account? Raw API keys are shown once — paste an ae_… key here or click “New API key” above.",
      cls: "text-warning",
    };
  } else {
    hint = { text: "Paste an ae_… API key or create one in API KEYS above.", cls: "text-base-content/55" };
  }

  function onPathChange(value: string) {
    setPath(value);
    setReqLine(`GET ${value.trim() || "/"}`);
    setError(null);
  }

  async function send() {
    setError(null);
    const base = resolveGateway();
    if (!base) {
      setError({ kind: "err", text: "No gateway configured. Return to setup or pass ?gateway=http://localhost:9000." });
      return;
    }

    let target = path.trim();
    if (!target) {
      setError({ kind: "err", text: "Enter an API route path (e.g. /v1/youtube/@mkbhd/posts?limit=2)." });
      return;
    }
    if (/^https?:\/\//i.test(target)) {
      setError({ kind: "err", text: "Enter a relative path starting with /v1/… rather than a full URL." });
      return;
    }
    if (!target.startsWith("/")) target = `/${target}`;
    setPath(target);
    setReqLine(`GET ${target}`);

    const candidate = (keyDraft?.trim() || storedApiKey || "").trim();
    if (looksLikeUnlockCode(candidate, unlockCode)) {
      setStatus({ text: "BLOCKED", tone: "err" });
      setError({
        kind: "err",
        text: "Refusing to send a 16-digit unlock code in X-API-Key. Paste or create a rotatable ae_… API key instead.",
      });
      return;
    }
    if (!candidate) {
      setStatus({ text: "NO API KEY", tone: "warn" });
      setError({
        kind: "err",
        text: "Paste your ae_… API key above (or click “New API key” in the API KEYS panel) to send a request.",
      });
      return;
    }

    const headers: Record<string, string> = { "X-API-Key": candidate };
    if (noCache) headers["Cache-Control"] = "no-cache";

    setBusy(true);
    const t0 = performance.now();
    try {
      const res = await fetch(base + target, { method: "GET", headers });
      const elapsed = Math.max(1, Math.round(performance.now() - t0));
      const text = await res.text();
      let parsed: unknown = null;
      try {
        parsed = JSON.parse(text);
      } catch {
        /* plain text */
      }

      setStatus({
        text: `${res.status} ${statusWord(res.status, res.statusText, res.ok)}`,
        tone: res.ok ? "ok" : "err",
      });
      setLatency(`${elapsed} ms`);

      const xCache = (res.headers.get("x-cache") || "").toUpperCase();
      setCache(xCache ? { text: xCache, tone: cacheTone(xCache) } : { text: "DIRECT", tone: "neutral" });

      const charged = chargedCredits({
        ok: res.ok,
        cost: res.headers.get("x-credits-cost"),
        charged: res.headers.get("x-charged"),
      });
      setCost(charged > 0 ? { text: `-${charged} cr`, tone: "warn" } : { text: "0 cr · uncharged", tone: "ok" });

      const remCredits = res.headers.get("x-credits-remaining");
      const remRate = res.headers.get("x-ratelimit-remaining");
      if (remCredits !== null && remCredits !== "") {
        onAccounting(Number(remCredits), remRate);
      } else if (
        target.startsWith("/v1/usage") &&
        parsed &&
        typeof (parsed as { credits?: unknown }).credits === "number"
      ) {
        const usage = parsed as { credits: number; rateLimitRemaining?: number | string };
        onAccounting(
          usage.credits,
          usage.rateLimitRemaining !== undefined ? String(usage.rateLimitRemaining) : null,
          usage,
        );
      }

      const foot: string[] = [];
      if (remCredits) foot.push(`${remCredits} cr remaining`);
      if (remRate) foot.push(`${remRate}/min left`);
      if (noCache) foot.push("no-cache");
      setMetaFoot(foot.join(" · ") || "accounting headers synced");

      setOutput(parsed !== null ? { json: parsed } : { text: text || "(empty response body)" });
    } catch (e) {
      setStatus({ text: "NETWORK ERR", tone: "err" });
      setError({
        kind: "err",
        text: `Request failed (${errorMessage(e)}). Verify the gateway is running and exposes CORS.`,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div id="playgroundPanel" className="card card-border bg-base-100 lg:col-span-2">
      <div className="card-body gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PanelTitle sub="try an API call">Live playground</PanelTitle>
          <span className="badge badge-success badge-soft font-mono text-xs">X-API-Key · CORS live</span>
        </div>
        <p className="text-sm text-base-content/65">
          Run a real request against the configured gateway and inspect accounting headers, RAM cache state and
          normalized JSON in place.
        </p>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-base-content/60">
                Preset endpoint
              </span>
              <select
                id="playPreset"
                className="select w-full"
                value={presetValue}
                onChange={(e) => {
                  if (e.target.value) onPathChange(e.target.value);
                }}
              >
                {presetValue === "" && <option value="">Custom path</option>}
                {PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-base-content/60">
                Request path{" "}
                <em className="font-normal normal-case tracking-normal">
                  (editable — sent to your configured gateway)
                </em>
              </span>
              <input
                id="playPath"
                type="text"
                className="input w-full font-mono text-sm"
                spellCheck={false}
                autoComplete="off"
                value={path}
                onChange={(e) => onPathChange(e.target.value)}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-base-content/60">
                API key{" "}
                <em className="font-normal normal-case tracking-normal">
                  (<code className="font-mono">X-API-Key</code> — rotatable <code className="font-mono">ae_…</code> key,
                  never your unlock code)
                </em>
              </span>
              <input
                id="playApiKey"
                type="text"
                className={`input w-full font-mono text-sm ${blocked ? "input-error" : ""}`}
                placeholder="ae_paste_or_create_an_api_key…"
                spellCheck={false}
                autoComplete="off"
                value={apiKey}
                onChange={(e) => {
                  setKeyDraft(e.target.value);
                  if (!looksLikeUnlockCode(e.target.value, unlockCode)) setError(null);
                }}
              />
              <small id="playKeyHint" className={`mt-1.5 block text-xs ${hint.cls}`}>
                {hint.text}
              </small>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  id="playNoCache"
                  type="checkbox"
                  className="checkbox checkbox-sm checkbox-primary"
                  checked={noCache}
                  onChange={(e) => setNoCache(e.target.checked)}
                />
                <span>
                  Bypass cache (<code className="font-mono text-xs">Cache-Control: no-cache</code>)
                </span>
              </label>
              <BusyButton id="playSendBtn" busy={busy} busyLabel="Sending…" className="btn btn-primary" onClick={send}>
                Send request <span aria-hidden="true">→</span>
              </BusyButton>
            </div>
            <Notice message={error} />
          </div>

          <div className="code-surface flex min-w-0 flex-col overflow-hidden rounded-box border border-base-content/15">
            <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2.5">
              <Pill id="playStatusPill" pill={status} />
              <Pill id="playCachePill" pill={cache} />
              <Pill id="playCostPill" pill={cost} />
              <span id="playLatency" className="tabular font-mono text-xs opacity-65">
                {latency}
              </span>
              <span className="ml-auto">
                <CopyButton text={() => rawText} label="Copy JSON" className="btn btn-ghost btn-xs text-current" />
              </span>
            </div>
            <pre
              id="playOutput"
              className="max-h-96 min-h-56 flex-1 overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-[0.8rem] leading-relaxed"
              aria-live="polite"
            >
              {"json" in output ? <JsonView value={output.json} /> : output.text}
            </pre>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-2 font-mono text-xs opacity-65">
              <span id="playReqLine" className="truncate">
                {reqLine}
              </span>
              <span id="playMetaFoot">{metaFoot}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
