"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { api } from "@/lib/gateway";
import { formatInt } from "@/lib/format";
import { errorMessage, type Message, type Remote } from "@/lib/remote";
import type { Invoice, PacksResponse, RedeemResponse, SettleResponse } from "@/lib/types";
import { BusyButton, Notice, PanelTitle } from "@/components/ui/Feedback";

type Pack = NonNullable<PacksResponse["packs"]>[number];

interface PaymentsPanelProps {
  unlockCode: string;
  /** Bumped by the parent to re-probe `/v1/payments/packs` (on refresh). */
  probeToken: number;
  onCredits: (credits: number) => void;
  onRedeemed: () => Promise<void> | void;
  ref?: Ref<PaymentsHandle>;
}

export interface PaymentsHandle {
  notify: (message: Message) => void;
}

function modeBadge(mode: string): string {
  if (mode === "sandbox") return "SANDBOX · PAY AS YOU GO";
  if (mode === "nowpayments") return "NOWPAYMENTS · PAY AS YOU GO";
  return "CRYPTO · PAY AS YOU GO";
}

export function PaymentsPanel({ unlockCode, probeToken, onCredits, onRedeemed, ref }: PaymentsPanelProps) {
  const [probe, setProbe] = useState<Remote<{ mode: string; packs: Pack[] } | null>>({ status: "loading" });
  const [selected, setSelected] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [voucher, setVoucher] = useState("");
  const [buying, setBuying] = useState(false);
  const [invoiceBusy, setInvoiceBusy] = useState<"settle" | "check" | null>(null);
  const [redeeming, setRedeeming] = useState(false);

  useImperativeHandle(ref, () => ({ notify: setMessage }), []);

  // Probe whether a payment provider is enabled; fall back to the honest notice otherwise.
  useEffect(() => {
    let cancelled = false;
    api<PacksResponse>("GET", "/v1/payments/packs")
      .then((info) => {
        if (cancelled) return;
        if (info && info.enabled === true && Array.isArray(info.packs) && info.packs.length > 0) {
          setProbe({ status: "ok", data: { mode: info.mode || "sandbox", packs: info.packs } });
        } else {
          setProbe({ status: "ok", data: null });
        }
      })
      .catch(() => {
        if (!cancelled) setProbe({ status: "ok", data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [probeToken]);

  const enabled = probe.status === "ok" && probe.data !== null;
  const packs = probe.status === "ok" && probe.data ? probe.data.packs : [];
  const mode = probe.status === "ok" && probe.data ? probe.data.mode : "disabled";
  const selectedId = selected && packs.some((p) => p.id === selected) ? selected : (packs[0]?.id ?? null);

  async function autoRedeem(voucherCode: string, fallbackCredits?: number) {
    const redeemed = await api<RedeemResponse>("POST", "/v1/redeem", { body: { code: voucherCode, unlockCode } });
    const added = redeemed?.added ?? fallbackCredits ?? 0;
    setInvoice((inv) => (inv ? { ...inv, status: "settled", voucherCode, redeemed: true } : inv));
    setMessage({
      kind: "ok",
      text: `Settled & redeemed +${formatInt(added)} cr. You now have ${formatInt(redeemed.credits)} credits.`,
    });
    onCredits(redeemed.credits);
    await onRedeemed();
  }

  async function buy() {
    if (!selectedId) return;
    setBuying(true);
    setMessage(null);
    try {
      const inv = await api<Invoice>("POST", "/v1/payments/checkout", { body: { packId: selectedId } });
      setInvoice({ ...inv, mode: inv.mode || mode, redeemed: false });
    } catch (e) {
      setMessage({ kind: "err", text: errorMessage(e) });
    } finally {
      setBuying(false);
    }
  }

  async function settle() {
    if (!invoice?.invoiceId) return;
    setInvoiceBusy("settle");
    setMessage(null);
    try {
      const settled = await api<SettleResponse>(
        "POST",
        `/v1/payments/sandbox/${encodeURIComponent(invoice.invoiceId)}/settle`,
        { body: {} },
      );
      if (!settled?.voucherCode) throw new Error("Sandbox settlement did not return a voucher code.");
      await autoRedeem(settled.voucherCode, settled.credits || invoice.pack?.credits);
    } catch (e) {
      setMessage({ kind: "err", text: errorMessage(e) });
    } finally {
      setInvoiceBusy(null);
    }
  }

  async function checkInvoice() {
    if (!invoice?.invoiceId) return;
    setInvoiceBusy("check");
    setMessage(null);
    try {
      const latest = await api<Invoice>("GET", `/v1/payments/invoices/${encodeURIComponent(invoice.invoiceId)}`);
      setInvoice((inv) => (inv ? { ...inv, ...latest } : inv));
      if (latest?.voucherCode) {
        await autoRedeem(latest.voucherCode, latest.pack?.credits);
      } else {
        setMessage({
          kind: "ok",
          text: `Invoice status: ${latest?.status || "pending"}. Complete payment, then check again.`,
        });
      }
    } catch (e) {
      setMessage({ kind: "err", text: errorMessage(e) });
    } finally {
      setInvoiceBusy(null);
    }
  }

  async function redeem() {
    const code = voucher.trim();
    if (!code || !unlockCode) {
      setMessage({
        kind: "err",
        text: "Paste a voucher code and make sure your unlock code is still in this browser.",
      });
      return;
    }
    setRedeeming(true);
    try {
      const out = await api<RedeemResponse>("POST", "/v1/redeem", { body: { code, unlockCode } });
      setMessage({ kind: "ok", text: `Added. You now have ${out.credits} credits.` });
      setVoucher("");
      await onRedeemed();
    } catch (e) {
      setMessage({ kind: "err", text: errorMessage(e) });
    } finally {
      setRedeeming(false);
    }
  }

  const settled = invoice ? invoice.status === "settled" || invoice.redeemed : false;
  const safeCheckout = invoice && /^https?:\/\//i.test(String(invoice.checkoutUrl || "")) ? invoice.checkoutUrl : "";
  const packLabel = invoice
    ? invoice.pack
      ? `${formatInt(invoice.pack.credits)} cr · $${invoice.pack.priceUsd} USD`
      : `${formatInt(invoice.credits || 0)} cr`
    : "";

  return (
    <div className="card card-border bg-base-100">
      <div className="card-body gap-4">
        <PanelTitle>Add quota</PanelTitle>
        <p className="text-sm text-base-content/65">
          PayAsYouGo credits — no subscription, no calendar expiry, zero identity linked to billing.
        </p>

        {enabled && (
          <div id="packsBox" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span id="packsModeBadge" className="badge badge-info badge-soft font-semibold">
                {modeBadge(mode)}
              </span>
              <span className="text-xs text-base-content/55">Zero subscription · zero identity</span>
            </div>

            <div role="radiogroup" aria-label="Credit packs" className="grid gap-2 sm:grid-cols-3">
              {packs.map((p) => {
                const on = p.id === selectedId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setSelected(p.id)}
                    className={`rounded-box border p-3 text-left transition-colors ${
                      on ? "border-primary bg-primary/10" : "border-base-content/15 hover:border-base-content/40"
                    }`}
                  >
                    <span className="block text-sm font-semibold">{p.name || "Pack"}</span>
                    <span className="tabular mt-0.5 block font-mono text-xs">
                      {formatInt(p.credits)} cr · ${p.priceUsd}
                    </span>
                    <span className="mt-1 block text-[0.7rem] text-base-content/50">one-time · never expires</span>
                  </button>
                );
              })}
            </div>

            <BusyButton
              id="buyPackBtn"
              busy={buying}
              busyLabel="Creating invoice…"
              className="btn btn-primary btn-block"
              onClick={buy}
            >
              Buy pack <span aria-hidden="true">↗</span>
            </BusyButton>

            {invoice && (
              <div id="invoiceBox" className="rounded-box border border-base-content/15 bg-base-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="break-all font-mono text-xs">{invoice.invoiceId}</span>
                  <span className={`badge badge-soft font-mono text-xs ${settled ? "badge-success" : "badge-warning"}`}>
                    {invoice.redeemed ? "SETTLED & REDEEMED" : String(invoice.status || "pending").toUpperCase()}
                  </span>
                </div>
                <p className="mt-2 text-xs text-base-content/65">
                  {packLabel} · zero account metadata stored on invoice.
                </p>

                {!settled && invoice.mode === "sandbox" && (
                  <div className="mt-3">
                    <BusyButton
                      busy={invoiceBusy === "settle"}
                      busyLabel="Settling & redeeming…"
                      className="btn btn-outline btn-block"
                      onClick={settle}
                    >
                      Simulate crypto settlement (local)
                    </BusyButton>
                  </div>
                )}
                {!settled &&
                  invoice.mode !== "sandbox" &&
                  (invoice.mode === "nowpayments" || invoice.mode === "btcpay" || invoice.checkoutUrl) && (
                    <div className="mt-3 flex flex-col gap-2">
                      {safeCheckout && (
                        <a
                          className="btn btn-primary btn-block"
                          href={safeCheckout}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Open crypto checkout <span aria-hidden="true">↗</span>
                        </a>
                      )}
                      <BusyButton
                        busy={invoiceBusy === "check"}
                        busyLabel="Checking…"
                        className="btn btn-outline btn-block"
                        onClick={checkInvoice}
                      >
                        Check payment status
                      </BusyButton>
                    </div>
                  )}
              </div>
            )}

            <div className="divider my-1 text-xs uppercase tracking-wider text-base-content/50">
              Or redeem a voucher
            </div>
          </div>
        )}

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-base-content/60">
            Voucher code
          </span>
          <input
            id="voucherInput"
            type="text"
            className="input w-full font-mono text-sm"
            placeholder="paste your code…"
            spellCheck={false}
            autoComplete="off"
            value={voucher}
            onChange={(e) => setVoucher(e.target.value)}
          />
        </label>
        <BusyButton busy={redeeming} busyLabel="Adding…" className="btn btn-outline btn-block" onClick={redeem}>
          Add credits
        </BusyButton>
        <Notice message={message} id="redeemMsg" />

        {!enabled && (
          <div id="noPaymentNotice" className="alert alert-soft alert-info text-sm">
            <div>
              <span className="badge badge-info badge-sm font-semibold">NO PAYMENT PROVIDER YET</span>
              <p className="mt-2 leading-relaxed">
                Voucher codes will be issued by the payment provider once the hosted service launches. The redemption
                flow is already live in the gateway — you can test it today with a code issued by your own{" "}
                <code className="font-mono">core</code> admin.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Keep a ref type for the parent without exposing internals. */
export function usePaymentsRef() {
  return useRef<PaymentsHandle>(null);
}
