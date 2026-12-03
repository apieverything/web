import { describe, expect, it } from "vitest";
import { tokenizeJson } from "@/lib/json";
import { cacheTone, chargedCredits, statusWord } from "@/lib/playground";
import { normalizeGateway } from "@/lib/gateway";
import { SAMPLES } from "@/lib/data";

describe("tokenizeJson", () => {
  it("round-trips: concatenated tokens equal the pretty-printed JSON", () => {
    for (const s of SAMPLES) {
      const text = JSON.stringify(s.json, null, 2);
      expect(
        tokenizeJson(s.json)
          .map((t) => t.text)
          .join(""),
      ).toBe(text);
    }
  });

  it("classifies keys, strings, numbers, booleans and null", () => {
    const kinds = tokenizeJson({ a: "x", b: 1.5, c: true, d: null }).filter(
      (t) => t.kind !== "plain" && t.kind !== "punc",
    );
    expect(kinds.map((t) => t.kind)).toEqual(["key", "str", "key", "num", "key", "bool", "key", "null"]);
  });

  it("never interprets markup (React escapes it later)", () => {
    const tokens = tokenizeJson({ html: "<script>alert(1)</script>" });
    expect(tokens.some((t) => t.kind === "str" && t.text.includes("<script>"))).toBe(true);
  });
});

describe("playground accounting", () => {
  it("reads X-Charged as boolean or number", () => {
    expect(chargedCredits({ ok: true, cost: "3", charged: "true" })).toBe(3);
    expect(chargedCredits({ ok: true, cost: "3", charged: "false" })).toBe(0);
    expect(chargedCredits({ ok: true, cost: "3", charged: "2" })).toBe(2);
  });

  it("falls back to the cost on success, and never charges failures", () => {
    expect(chargedCredits({ ok: true, cost: "2", charged: null })).toBe(2);
    expect(chargedCredits({ ok: false, cost: "2", charged: null })).toBe(0);
    expect(chargedCredits({ ok: true, cost: null, charged: null })).toBe(0);
  });

  it("maps cache and status labels", () => {
    expect(cacheTone("HIT")).toBe("info");
    expect(cacheTone("COALESCED")).toBe("info");
    expect(cacheTone("BYPASS")).toBe("warn");
    expect(cacheTone("MISS")).toBe("ok");
    expect(statusWord(429, "", false)).toBe("Rate Limited");
    expect(statusWord(200, "Fine", true)).toBe("Fine");
  });
});

describe("normalizeGateway", () => {
  it("adds https, trims and drops the trailing slash", () => {
    expect(normalizeGateway("api.example.com/")).toBe("https://api.example.com");
    expect(normalizeGateway(" http://localhost:9000 ")).toBe("http://localhost:9000");
  });

  it("rejects empty input and embedded credentials", () => {
    expect(normalizeGateway("")).toBeNull();
    expect(normalizeGateway(null)).toBeNull();
    expect(normalizeGateway("https://user:pass@evil.example")).toBeNull();
    expect(normalizeGateway("https://a b.example")).toBeNull();
  });
});
