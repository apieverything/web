/**
 * Credential storage + a tiny external store so React components can read it
 * with useSyncExternalStore (SSR-safe: the server snapshot is always null).
 *
 * The unlock code and the API key stay in the browser: sessionStorage by
 * default, plus localStorage when the user ticks "remember on this device".
 */

const UNLOCK_KEY = "ae_unlock";
const APIKEY_KEY = "ae_api_key";
const GATEWAY_KEY = "ae_gateway";

type Listener = () => void;
const listeners = new Set<Listener>();

function emit(): void {
  listeners.forEach((l) => l());
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  const onStorage = () => listener();
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

function read(name: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(name) || window.localStorage.getItem(name) || null;
  } catch {
    return null;
  }
}

function write(name: string, value: string, remember: boolean): void {
  try {
    window.sessionStorage.setItem(name, value);
    if (remember) window.localStorage.setItem(name, value);
    else window.localStorage.removeItem(name);
  } catch {
    /* storage blocked: keep going, the session simply will not persist */
  }
  emit();
}

function remove(name: string): void {
  try {
    window.sessionStorage.removeItem(name);
    window.localStorage.removeItem(name);
  } catch {
    /* ignore */
  }
}

export const storage = {
  getUnlock: (): string | null => read(UNLOCK_KEY),
  getApiKey: (): string | null => read(APIKEY_KEY),
  getGateway: (): string | null => read(GATEWAY_KEY),

  setUnlock: (code: string, remember: boolean): void => write(UNLOCK_KEY, code, remember),
  setApiKey: (key: string, remember: boolean): void => write(APIKEY_KEY, key, remember),
  setGateway: (url: string): void => {
    write(GATEWAY_KEY, url, true);
  },

  clearApiKey: (): void => {
    remove(APIKEY_KEY);
    emit();
  },
  forgetAll: (): void => {
    remove(UNLOCK_KEY);
    remove(APIKEY_KEY);
    emit();
  },
};

/** Snapshot helpers for useSyncExternalStore. */
export const snapshots = {
  unlock: (): string | null => storage.getUnlock(),
  apiKey: (): string | null => storage.getApiKey(),
  server: (): null => null,
};

/**
 * Client-side guard: strictly block 16-digit unlock codes from ever being
 * sent in X-API-Key, even if pasted with spaces or hyphens. `currentUnlock`
 * is injected so the function stays pure and testable.
 */
export function looksLikeUnlockCode(raw: string, currentUnlock: string | null = null): boolean {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return false;
  if (/^ae_/i.test(trimmed)) return false;
  const compact = trimmed.replace(/[\s-]+/g, "");
  if (/^\d{16}$/.test(compact)) return true;
  return Boolean(currentUnlock && compact === currentUnlock);
}
