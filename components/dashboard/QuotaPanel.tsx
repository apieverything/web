"use client";

import { QUOTA_BAR_MAX } from "@/lib/config";
import { formatInt, maskUnlockCode, quotaPercent } from "@/lib/format";
import { PanelTitle } from "@/components/ui/Feedback";

export interface QuotaState {
  credits: number | null;
  rateLimit: string;
  activeKeys: string;
  account: string;
}

export function QuotaPanel({
  quota,
  unlockCode,
  refreshing,
  onRefresh,
}: {
  quota: QuotaState;
  unlockCode: string;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const pct = quota.credits === null ? 0 : quotaPercent(quota.credits, QUOTA_BAR_MAX);
  const meta: ReadonlyArray<readonly [string, string]> = [
    ["Unlock code", maskUnlockCode(unlockCode)],
    ["Active API keys", quota.activeKeys],
    ["Rate limit", quota.rateLimit],
    ["Account", quota.account],
  ];

  return (
    <div className="card card-border border-primary/30 bg-base-100">
      <div className="card-body gap-4">
        <PanelTitle>Your quota</PanelTitle>
        <div className="flex items-baseline gap-3">
          <strong id="creditsValue" className="tabular text-5xl font-semibold tracking-tight">
            {quota.credits === null ? "—" : formatInt(quota.credits)}
          </strong>
          <span className="text-sm text-base-content/60">credits left</span>
        </div>
        <progress
          id="creditsBar"
          className="progress progress-primary h-2 w-full"
          value={pct}
          max={100}
          aria-label="Credits remaining"
        />
        <p className="text-sm leading-relaxed text-base-content/65">
          PayAsYouGo — no monthly reset, no subscription, no auto-renew. You are charged only for successful requests.
        </p>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          {meta.map(([k, v]) => (
            <div key={k} className="rounded-field bg-base-200 px-3 py-2.5">
              <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-base-content/50">{k}</dt>
              <dd className="tabular mt-0.5 truncate font-mono text-[0.8rem]">{v}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="btn btn-outline btn-block" onClick={onRefresh} disabled={refreshing}>
          {refreshing ? <span className="loading loading-spinner loading-xs" aria-hidden="true" /> : null} Refresh ↻
        </button>
      </div>
    </div>
  );
}
