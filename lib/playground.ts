export type Tone = "ok" | "warn" | "err" | "info" | "neutral";

export const STATUS_LABELS: Record<number, string> = {
  200: "OK",
  201: "Created",
  204: "No Content",
  400: "Bad Request",
  401: "Unauthorized",
  402: "Insufficient Credits",
  403: "Forbidden",
  404: "Not Found",
  429: "Rate Limited",
  500: "Server Error",
  502: "Bad Gateway",
  503: "Unavailable",
};

export function statusWord(status: number, statusText: string, ok: boolean): string {
  return statusText || STATUS_LABELS[status] || (ok ? "OK" : "ERROR");
}

export function cacheTone(xCache: string): Tone {
  if (xCache === "HIT" || xCache === "COALESCED") return "info";
  if (xCache === "BYPASS") return "warn";
  return "ok";
}

/**
 * Work out how many credits were really charged from the accounting headers.
 * `X-Charged` can be "true" / "false" / a number; when absent a successful
 * response is assumed charged at `X-Credits-Cost`.
 */
export function chargedCredits(opts: { ok: boolean; cost: string | null; charged: string | null }): number {
  const costNum = opts.cost !== null && opts.cost !== "" ? Number(opts.cost) : null;
  if (opts.charged !== null && opts.charged !== "") {
    if (opts.charged === "true") return costNum ?? 0;
    if (opts.charged === "false") return 0;
    return Number(opts.charged) || 0;
  }
  if (opts.ok && costNum) return costNum;
  return 0;
}

export interface Preset {
  value: string;
  label: string;
}

export const PRESETS: readonly Preset[] = [
  { value: "/v1/instagram/kametolol/posts?limit=2", label: "Instagram — @kametolol posts (3 cr)" },
  { value: "/v1/instagram/kametolol", label: "Instagram — @kametolol profile (1 cr)" },
  { value: "/v1/youtube/@mkbhd/posts?limit=2", label: "YouTube — @mkbhd videos (2 cr)" },
  { value: "/v1/youtube/videos/dQw4w9WgXcQ/transcript?lang=en", label: "YouTube — video transcript (2 cr)" },
  { value: "/v1/youtube/search?q=open+source&limit=3", label: "YouTube — search videos (2 cr)" },
  { value: "/v1/linkedin/jobs/search?keywords=python&location=France&limit=3", label: "LinkedIn — job search (1 cr)" },
  { value: "/v1/tiktok/khaby.lame/posts?limit=3", label: "TikTok — @khaby.lame posts (3 cr)" },
  { value: "/v1/tiktok/khaby.lame", label: "TikTok — @khaby.lame profile (1 cr)" },
  { value: "/v1/usage", label: "Gateway — /v1/usage (0 cr)" },
];
