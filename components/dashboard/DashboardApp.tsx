"use client";

import { useState, useSyncExternalStore } from "react";
import { REPO_URL, STARTER_CREDITS } from "@/lib/config";
import { api } from "@/lib/gateway";
import { errorMessage, type Message } from "@/lib/remote";
import { storage } from "@/lib/storage";
import type { KeyCreated } from "@/lib/types";
import { useGatewayUrl, useStoredApiKey, useUnlockCode } from "@/hooks/useStore";
import { DashboardView } from "./DashboardView";
import { IntroView } from "./IntroView";
import { ApiKeyReveal, UnlockReveal } from "./RevealViews";

type View = "intro" | "unlock" | "apikey" | "dash";

const noopSubscribe = () => () => {};

/** true only after hydration, so we never flash the intro to a returning user. */
function useMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function DashboardApp() {
  const mounted = useMounted();
  const unlockCode = useUnlockCode();
  const storedApiKey = useStoredApiKey();
  const gateway = useGatewayUrl();

  const [override, setOverride] = useState<View | null>(null);
  const [remember, setRemember] = useState(false);
  const [pending, setPending] = useState<{ code: string; credits: number } | null>(null);
  const [revealed, setRevealed] = useState<{ key: string; reason: string } | null>(null);

  if (!mounted) {
    return (
      <div className="flex justify-center py-32" aria-busy="true">
        <span className="loading loading-spinner loading-lg text-primary" aria-label="Loading" />
      </div>
    );
  }

  const view: View = override ?? (unlockCode ? "dash" : "intro");

  function forget() {
    storage.forgetAll();
    setPending(null);
    setRevealed(null);
    setOverride("intro");
  }

  /** Step 1 -> 2: persist the unlock code, mint the first API key. */
  async function continueFromUnlock(): Promise<Message | null> {
    if (!pending) {
      setOverride("intro");
      return null;
    }
    try {
      storage.setUnlock(pending.code, remember);
      const created = await api<KeyCreated>("POST", "/v1/keys", { unlockCode: pending.code, body: { name: "first" } });
      if (!created?.apiKey) throw new Error("The gateway did not return an API key.");
      storage.setApiKey(created.apiKey, remember);
      setRevealed({ key: created.apiKey, reason: "first key" });
      setOverride("apikey");
      return null;
    } catch (e) {
      return { kind: "err", text: `Could not create your first API key: ${errorMessage(e)}` };
    }
  }

  return (
    <>
      {gateway === null && (
        <div role="note" className="alert alert-soft alert-warning mb-8 items-start text-sm" id="notLive">
          <span className="status status-warning mt-1.5" aria-hidden="true" />
          <div>
            <strong>Not launched yet.</strong> There is no public hosted instance, no pricing and no payment provider.
            This dashboard is fully functional against any{" "}
            <a className="link" href={REPO_URL} target="_blank" rel="noopener noreferrer">
              <code className="font-mono">core</code> gateway
            </a>{" "}
            — point it at your own to try the flow. Self-hosting stays free and complete.
          </div>
        </div>
      )}

      {view === "intro" && (
        <IntroView
          remember={remember}
          onRememberChange={setRemember}
          onCreated={(code, credits) => {
            setPending({ code, credits: credits ?? STARTER_CREDITS });
            setOverride("unlock");
          }}
          onUnlocked={(code) => {
            storage.setUnlock(code, remember);
            storage.clearApiKey();
            setOverride("dash");
          }}
        />
      )}

      {view === "unlock" && pending && (
        <UnlockReveal code={pending.code} credits={pending.credits} onContinue={continueFromUnlock} />
      )}

      {view === "apikey" && revealed && (
        <ApiKeyReveal apiKey={revealed.key} reason={revealed.reason} onDone={() => setOverride("dash")} />
      )}

      {view === "dash" && unlockCode && (
        <DashboardView
          unlockCode={unlockCode}
          storedApiKey={storedApiKey}
          onKeyIssued={(key, reason) => {
            storage.setApiKey(key, remember);
            setRevealed({ key, reason });
            setOverride("apikey");
          }}
          onForget={forget}
        />
      )}
    </>
  );
}
