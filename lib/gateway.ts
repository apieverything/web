import { GATEWAY_URL } from "./config";
import { storage } from "./storage";

export class GatewayError extends Error {
  readonly status: number | null;
  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = "GatewayError";
    this.status = status;
  }
}

/** Only http(s) URLs, no embedded credentials. Returns null when invalid. */
export function normalizeGateway(raw: string | null | undefined): string | null {
  let value = String(raw ?? "")
    .trim()
    .replace(/\/$/, "");
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  if (!/^https?:\/\/[^@\s]+$/i.test(value)) return null;
  return value;
}

function queryParam(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("gateway");
}

/**
 * Resolution order (same as the previous static site):
 *  1. ?gateway=none     -> forced "not launched" state
 *  2. ?gateway=<url>
 *  3. gateway saved in the browser
 *  4. NEXT_PUBLIC_GATEWAY_URL (build-time)
 *  5. localhost preview -> http://localhost:9000
 */
export function resolveGateway(): string | null {
  if (typeof window === "undefined") return null;
  const param = queryParam();
  if (param === "none") return null;
  const fromQuery = param ? normalizeGateway(param) : null;
  if (fromQuery) return fromQuery;
  const saved = storage.getGateway();
  if (saved) return normalizeGateway(saved);
  if (GATEWAY_URL) return normalizeGateway(GATEWAY_URL);
  if (["localhost", "127.0.0.1"].includes(window.location.hostname)) return "http://localhost:9000";
  return null;
}

/** Value to pre-fill in the advanced gateway field (explicit choices only). */
export function explicitGateway(): string {
  if (queryParam() === "none") return "";
  const fromQuery = queryParam() ? normalizeGateway(queryParam()) : null;
  return fromQuery || storage.getGateway() || normalizeGateway(GATEWAY_URL) || "";
}

export function isForcedNone(): boolean {
  return queryParam() === "none";
}

export interface ApiOptions {
  body?: unknown;
  apiKey?: string | null;
  unlockCode?: string | null;
}

/**
 * Credential separation is enforced here: the unlock code is only ever sent
 * as X-Unlock-Code, the ae_… API key only as X-API-Key.
 */
export async function api<T = unknown>(
  method: "GET" | "POST" | "DELETE",
  path: string,
  { body = null, apiKey = null, unlockCode = null }: ApiOptions = {},
): Promise<T> {
  const base = resolveGateway();
  if (!base) throw new GatewayError("No gateway configured. Set the Gateway URL field above.");

  const headers: Record<string, string> = {};
  if (apiKey) headers["X-API-Key"] = apiKey;
  if (unlockCode) headers["X-Unlock-Code"] = unlockCode;
  if (body) headers["Content-Type"] = "application/json";

  let res: Response;
  try {
    res = await fetch(base + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    throw new GatewayError(`Cannot reach the gateway (${reason}). Check the URL and that CORS is allowed.`);
  }

  const text = await res.text();
  let json: unknown = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* non-JSON body */
  }
  if (!res.ok) {
    const err = (json as { error?: { code?: string; hint?: string } } | null)?.error;
    const code = err?.code || `HTTP_${res.status}`;
    const hint = err?.hint ? ` — ${err.hint}` : "";
    throw new GatewayError(`${code}${hint}`, res.status);
  }
  return json as T;
}
