"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, resolveGateway } from "@/lib/gateway";
import { errorMessage, type Message, type Remote } from "@/lib/remote";
import type { ApiKeyRow, KeyCreated, KeysResponse, StatusResponse, UsageResponse } from "@/lib/types";
import { CopyButton } from "@/components/ui/CopyButton";
import { PanelTitle } from "@/components/ui/Feedback";
import { useGatewayUrl } from "@/hooks/useStore";
import { KeysPanel } from "./KeysPanel";
import { PaymentsPanel, type PaymentsHandle } from "./PaymentsPanel";
import { PlaygroundPanel } from "./PlaygroundPanel";
import { QuotaPanel, type QuotaState } from "./QuotaPanel";
import { CostsPanel, StatusPanel } from "./StatusCostsPanels";

interface DashboardViewProps {
  unlockCode: string;
  storedApiKey: string | null;
  /** A key was created/rotated: persist it and show the reveal screen. */
  onKeyIssued: (apiKey: string, reason: string) => void;
  onForget: () => void;
}

const EMPTY_QUOTA: QuotaState = { credits: null, rateLimit: "— / min", activeKeys: "—", account: "—" };

function toQuota(usage: UsageResponse | null | undefined): QuotaState {
  return {
    credits: usage?.credits ?? 0,
    rateLimit: `${usage?.rateLimitRemaining ?? "—"} / min`,
    activeKeys: String(usage?.activeApiKeys ?? 0),
    account: String(usage?.accountHash ?? "").slice(0, 8) || "—",
  };
}

export function DashboardView({ unlockCode, storedApiKey, onKeyIssued, onForget }: DashboardViewProps) {
  const gateway = useGatewayUrl();
  const paymentsRef = useRef<PaymentsHandle>(null);

  const [quota, setQuota] = useState<QuotaState>(EMPTY_QUOTA);
  const [keys, setKeys] = useState<Remote<ApiKeyRow[]>>({ status: "loading" });
  const [status, setStatus] = useState<Remote<StatusResponse>>({ status: "loading" });
  const [keysMsg, setKeysMsg] = useState<Message | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [probeToken, setProbeToken] = useState(0);

  const loadUsage = useCallback(async () => {
    try {
      setQuota(toQuota(await api<UsageResponse>("GET", "/v1/usage", { unlockCode })));
    } catch (e) {
      setQuota((q) => ({ ...q, credits: null }));
      paymentsRef.current?.notify({ kind: "err", text: `Cannot read usage: ${errorMessage(e)}` });
    }
  }, [unlockCode]);

  const loadKeys = useCallback(async () => {
    try {
      const out = await api<KeysResponse>("GET", "/v1/keys", { unlockCode });
      setKeys({ status: "ok", data: out?.keys ?? [] });
    } catch (e) {
      setKeys({ status: "error", message: errorMessage(e) });
    }
  }, [unlockCode]);

  const loadStatus = useCallback(async () => {
    try {
      setStatus({ status: "ok", data: await api<StatusResponse>("GET", "/v1/status") });
    } catch (e) {
      setStatus({ status: "error", message: errorMessage(e) });
    }
  }, []);

  const loadAll = useCallback(async () => {
    setProbeToken((t) => t + 1);
    await Promise.all([loadUsage(), loadKeys(), loadStatus()]);
  }, [loadUsage, loadKeys, loadStatus]);

  // Initial load. The payments panel probes `/v1/payments/packs` by itself on mount,
  // so only the three account queries are started here. State is only set inside
  // promise callbacks, and a flag drops results that arrive after unmount.
  useEffect(() => {
    let cancelled = false;
    const live =
      <T,>(fn: (value: T) => void) =>
      (value: T) => {
        if (!cancelled) fn(value);
      };

    api<UsageResponse>("GET", "/v1/usage", { unlockCode })
      .then(live((usage) => setQuota(toQuota(usage))))
      .catch(live((e) => paymentsRef.current?.notify({ kind: "err", text: `Cannot read usage: ${errorMessage(e)}` })));

    api<KeysResponse>("GET", "/v1/keys", { unlockCode })
      .then(live((out) => setKeys({ status: "ok", data: out?.keys ?? [] })))
      .catch(live((e) => setKeys({ status: "error", message: errorMessage(e) })));

    api<StatusResponse>("GET", "/v1/status")
      .then(live((data) => setStatus({ status: "ok", data })))
      .catch(live((e) => setStatus({ status: "error", message: errorMessage(e) })));

    return () => {
      cancelled = true;
    };
  }, [unlockCode]);

  async function refresh() {
    setRefreshing(true);
    setQuota((q) => ({ ...q, credits: null }));
    setKeys({ status: "loading" });
    setStatus({ status: "loading" });
    await loadAll();
    setRefreshing(false);
  }

  /* ---------- key management ---------- */

  async function issue(path: string, body: unknown, reason: string) {
    setKeysMsg(null);
    try {
      const out = await api<KeyCreated>("POST", path, { unlockCode, body: body ?? {} });
      if (!out?.apiKey) throw new Error("The gateway did not return an API key.");
      onKeyIssued(out.apiKey, reason);
    } catch (e) {
      setKeysMsg({ kind: "err", text: errorMessage(e) });
    }
  }

  async function revoke(id: string) {
    setKeysMsg(null);
    try {
      await api("DELETE", `/v1/keys/${id}`, { unlockCode });
      setKeysMsg({ kind: "ok", text: "API key revoked. It can no longer call the APIs." });
      await loadAll();
    } catch (e) {
      setKeysMsg({ kind: "err", text: errorMessage(e) });
    }
  }

  /* ---------- derived ---------- */

  const base = gateway ?? "https://your-gateway";
  const shownKey = storedApiKey || "ae_YOUR_API_KEY";
  const curlExample = `curl "${base}/v1/instagram/kametolol/posts?limit=12" -H "X-API-Key: ${shownKey}"`;

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your dashboard</p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Everything at a glance.</h1>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onForget}>
          Forget this account
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <QuotaPanel quota={quota} unlockCode={unlockCode} refreshing={refreshing} onRefresh={refresh} />

        <KeysPanel
          keys={keys}
          message={keysMsg}
          onCreate={() => issue("/v1/keys", { name: "dashboard" }, "new key")}
          onResetAll={() => issue("/v1/keys/reset", null, "all keys reset")}
          onResetOne={(id) => issue(`/v1/keys/${id}/reset`, {}, "rotated key")}
          onRevoke={revoke}
        />

        <PlaygroundPanel
          storedApiKey={storedApiKey}
          unlockCode={unlockCode}
          onAccounting={(credits, rate, usage) => {
            setQuota((q) => ({
              ...q,
              credits: credits !== null && !Number.isNaN(credits) ? credits : q.credits,
              rateLimit: rate !== null && rate !== "" ? `${rate} / min` : q.rateLimit,
              activeKeys: q.activeKeys,
            }));
            void usage;
          }}
        />

        <PaymentsPanel
          ref={paymentsRef}
          unlockCode={unlockCode}
          probeToken={probeToken}
          onCredits={(credits) => setQuota((q) => ({ ...q, credits }))}
          onRedeemed={loadAll}
        />

        <div className="flex flex-col gap-6">
          <StatusPanel status={status} />
          <CostsPanel />
        </div>
      </div>

      <div className="card card-border mt-6 bg-base-100">
        <div className="card-body gap-3">
          <PanelTitle>Use your API key</PanelTitle>
          <div className="code-surface overflow-x-auto rounded-field p-4 font-mono text-[0.8rem] leading-relaxed">
            <pre>
              <code>
                <span className="tok-dim">curl</span>{" "}
                <span className="tok-str">{`"${base}/v1/instagram/kametolol/posts?limit=12"`}</span> \{"\n"}
                {"  "}-H <span className="tok-str">{`"X-API-Key: ${shownKey}"`}</span>
                {"\n"}
                <span className="tok-dim">curl</span> <span className="tok-str">{`"${base}/v1/usage"`}</span> -H{" "}
                <span className="tok-str">{`"X-API-Key: ${shownKey}"`}</span>
              </code>
            </pre>
          </div>
          <p className="text-xs text-base-content/55">
            Never put your 16-digit unlock code here. If this shows a placeholder, create a new API key above and copy
            it.
          </p>
          <div>
            <CopyButton text={curlExample} label="Copy example" className="btn btn-outline btn-sm" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Used by the orchestrator to decide whether the gateway notice must show. */
export function isGatewayLive(): boolean {
  return resolveGateway() !== null;
}
