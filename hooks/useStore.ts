"use client";

import { useSyncExternalStore } from "react";
import { explicitGateway, resolveGateway } from "@/lib/gateway";
import { snapshots, subscribe } from "@/lib/storage";

/** Unlock code kept in the browser (null on the server and when absent). */
export function useUnlockCode(): string | null {
  return useSyncExternalStore(subscribe, snapshots.unlock, snapshots.server);
}

/** Current rotatable API key kept in the browser. */
export function useStoredApiKey(): string | null {
  return useSyncExternalStore(subscribe, snapshots.apiKey, snapshots.server);
}

/** Gateway URL actually used for requests (null = not launched). */
export function useGatewayUrl(): string | null {
  return useSyncExternalStore(subscribe, resolveGateway, snapshots.server);
}

/** Explicitly configured gateway (query string, saved, or build-time), for the advanced field. */
export function useExplicitGateway(): string {
  return useSyncExternalStore(subscribe, explicitGateway, () => "");
}
