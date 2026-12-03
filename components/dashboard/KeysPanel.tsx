"use client";

import { useState } from "react";
import type { Message, Remote } from "@/lib/remote";
import type { ApiKeyRow } from "@/lib/types";
import { Notice, PanelTitle, Spinner } from "@/components/ui/Feedback";

interface KeysPanelProps {
  keys: Remote<ApiKeyRow[]>;
  message: Message | null;
  onCreate: () => Promise<void>;
  onResetAll: () => Promise<void>;
  onResetOne: (id: string) => Promise<void>;
  onRevoke: (id: string) => Promise<void>;
}

function KeyRow({
  row,
  onResetOne,
  onRevoke,
}: {
  row: ApiKeyRow;
  onResetOne: (id: string) => Promise<void>;
  onRevoke: (id: string) => Promise<void>;
}) {
  const [busy, setBusy] = useState<"reset" | "revoke" | null>(null);
  const created = row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "—";
  const used = row.lastUsedAt ? new Date(row.lastUsedAt).toLocaleString() : "never";

  async function run(kind: "reset" | "revoke") {
    setBusy(kind);
    try {
      await (kind === "reset" ? onResetOne(row.keyId) : onRevoke(row.keyId));
    } finally {
      setBusy(null);
    }
  }

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <span
        className={`status ${row.revoked ? "status-error" : "status-success"}`}
        role="img"
        aria-label={row.revoked ? "revoked" : "active"}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {row.name} · {row.revoked ? "revoked" : "active"}
        </p>
        <p className="truncate font-mono text-xs text-base-content/55">
          {row.hint} · created {created} · used {used}
        </p>
      </div>
      {!row.revoked && (
        <div className="flex gap-1">
          <button type="button" className="btn btn-ghost btn-xs" disabled={busy !== null} onClick={() => run("reset")}>
            {busy === "reset" ? <span className="loading loading-spinner loading-xs" /> : "Reset"}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-xs text-error"
            disabled={busy !== null}
            onClick={() => run("revoke")}
          >
            {busy === "revoke" ? <span className="loading loading-spinner loading-xs" /> : "Revoke"}
          </button>
        </div>
      )}
    </li>
  );
}

export function KeysPanel({ keys, message, onCreate, onResetAll, onResetOne, onRevoke }: KeysPanelProps) {
  const [busy, setBusy] = useState<"new" | "all" | null>(null);

  async function run(kind: "new" | "all") {
    setBusy(kind);
    try {
      await (kind === "new" ? onCreate() : onResetAll());
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="card card-border bg-base-100">
      <div className="card-body gap-4">
        <PanelTitle>API keys</PanelTitle>
        <p className="text-sm leading-relaxed text-base-content/65">
          The credentials your code uses. Create several, reset a leaked one, revoke what you no longer use. Your
          credits belong to the account, not to a key.
        </p>

        <div id="keysList">
          {keys.status === "loading" && <Spinner />}
          {keys.status === "error" && <p className="text-sm text-base-content/60">Keys unavailable — {keys.message}</p>}
          {keys.status === "ok" && keys.data.length === 0 && (
            <p className="text-sm text-base-content/60">No API keys yet. Create one to start calling the APIs.</p>
          )}
          {keys.status === "ok" && keys.data.length > 0 && (
            <ul className="divide-y divide-base-content/10">
              {keys.data.map((k) => (
                <KeyRow key={k.keyId} row={k} onResetOne={onResetOne} onRevoke={onRevoke} />
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" disabled={busy !== null} onClick={() => run("new")}>
            {busy === "new" && <span className="loading loading-spinner loading-xs" aria-hidden="true" />} New API key
          </button>
          <button type="button" className="btn btn-outline" disabled={busy !== null} onClick={() => run("all")}>
            {busy === "all" && <span className="loading loading-spinner loading-xs" aria-hidden="true" />} Reset all
          </button>
        </div>
        <Notice message={message} />
      </div>
    </div>
  );
}
