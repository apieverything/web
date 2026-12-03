export type JsonTokenKind = "key" | "str" | "num" | "bool" | "null" | "punc" | "plain";

export interface JsonToken {
  kind: JsonTokenKind;
  text: string;
}

const TOKEN_RE =
  /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"\s*:)|("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*")|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

/**
 * Split pretty-printed JSON into typed tokens. Rendering tokens as React nodes
 * means no raw HTML injection and no manual escaping: React escapes text itself.
 */
export function tokenizeJson(value: unknown): JsonToken[] {
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  const tokens: JsonToken[] = [];
  let last = 0;

  for (const m of text.matchAll(TOKEN_RE)) {
    const index = m.index ?? 0;
    if (index > last) tokens.push({ kind: "plain", text: text.slice(last, index) });
    const [full, key, str, bool, num] = m;
    if (key) {
      tokens.push({ kind: "key", text: key.replace(/\s*:$/, "") });
      tokens.push({ kind: "punc", text: ":" });
    } else if (str) {
      tokens.push({ kind: "str", text: str });
    } else if (bool) {
      tokens.push({ kind: bool === "null" ? "null" : "bool", text: bool });
    } else if (num) {
      tokens.push({ kind: "num", text: num });
    } else {
      tokens.push({ kind: "plain", text: full });
    }
    last = index + full.length;
  }
  if (last < text.length) tokens.push({ kind: "plain", text: text.slice(last) });
  return tokens;
}

export function stringifyJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}
