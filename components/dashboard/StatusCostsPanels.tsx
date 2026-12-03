"use client";

import { COSTS } from "@/lib/config";
import type { Remote } from "@/lib/remote";
import type { StatusResponse } from "@/lib/types";
import { PanelTitle, Spinner } from "@/components/ui/Feedback";

export function StatusPanel({ status }: { status: Remote<StatusResponse> }) {
  return (
    <div className="card card-border bg-base-100">
      <div className="card-body gap-3">
        <PanelTitle>API status</PanelTitle>
        <p className="text-sm text-base-content/65">Live health of every connector behind the gateway.</p>

        <div id="statusList">
          {status.status === "loading" && <Spinner />}
          {status.status === "error" && (
            <p className="text-sm text-base-content/60">Status unavailable — {status.message}</p>
          )}
          {status.status === "ok" && (status.data.services?.length ?? 0) === 0 && (
            <p className="text-sm text-base-content/60">No connectors configured.</p>
          )}
          {status.status === "ok" && (status.data.services?.length ?? 0) > 0 && (
            <ul className="divide-y divide-base-content/10">
              {status.data.services?.map((s) => (
                <li key={s.service} className="flex items-center gap-3 py-2.5 text-sm">
                  <span
                    className={`status ${s.ok ? "status-success" : "status-error"}`}
                    role="img"
                    aria-label={s.ok ? "up" : "down"}
                  />
                  <span className="font-medium">{s.service}</span>
                  <span className="tabular ml-auto font-mono text-xs text-base-content/55">
                    {s.ok ? `${s.latencyMs} ms · 200` : "unavailable"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {status.status === "ok" && (
          <p className="text-xs text-base-content/50">
            Checked {new Date(status.data.checkedAt).toLocaleTimeString()} · {status.data.healthy}/{status.data.total}{" "}
            healthy · {status.data.cached ? "cached" : "live"}
          </p>
        )}
      </div>
    </div>
  );
}

export function CostsPanel() {
  return (
    <div className="card card-border bg-base-100">
      <div className="card-body gap-3">
        <PanelTitle>What costs what</PanelTitle>
        <p className="text-sm text-base-content/65">Weighted by the work done upstream.</p>
        <table className="table table-sm">
          <tbody id="costsBody">
            {COSTS.map(([name, cost]) => (
              <tr key={name}>
                <td>{name}</td>
                <td className="tabular text-right font-mono">{cost} cr</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs text-base-content/55">
          A 429, a 5xx, a 404 or an empty response costs <strong>nothing</strong>.
        </p>
      </div>
    </div>
  );
}
