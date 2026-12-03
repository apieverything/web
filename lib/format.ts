export function formatInt(value: unknown): string {
  const num = Number(value);
  return Number.isFinite(num) ? num.toLocaleString("en-US") : String(value ?? "—");
}

/** "1234567812345678" -> "1234 5678 1234 5678" */
export function formatUnlockCode(code: string): string {
  return code.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

/** Keep only the last 4 digits visible. */
export function maskUnlockCode(code: string): string {
  return `•••• •••• •••• ${code.slice(-4)}`;
}

/** Strip everything that is not a digit and cap at 16 digits. */
export function cleanUnlockCode(raw: string): string {
  return String(raw ?? "")
    .replace(/\D/g, "")
    .slice(0, 16);
}

export function quotaPercent(credits: number, max: number): number {
  if (!Number.isFinite(credits) || max <= 0) return 0;
  return Math.max(2, Math.min(100, Math.round((credits / max) * 100)));
}
