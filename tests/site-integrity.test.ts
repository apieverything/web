/**
 * Honesty & sovereignty guards carried over from the old scripts/check.js.
 * They read the source files, so a regression fails CI before it ships.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COSTS, GATEWAY_URL } from "@/lib/config";
import { SAMPLES, STATS } from "@/lib/data";

const ROOT = path.resolve(__dirname, "..");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(path.join(ROOT, dir))) {
    const rel = path.join(dir, name);
    if (statSync(path.join(ROOT, rel)).isDirectory()) walk(rel, out);
    else if (/\.(tsx?|css)$/.test(name)) out.push(rel);
  }
  return out;
}

const SOURCES = ["app", "components", "lib", "hooks"].flatMap((d) => walk(d));

describe("hosted tier honesty", () => {
  it("keeps GATEWAY_URL empty in the public repository", () => {
    expect(GATEWAY_URL).toBe("");
    expect(read("lib/config.ts")).toMatch(/NEXT_PUBLIC_GATEWAY_URL \?\? ""/);
  });

  it("marks the hosted tier PLANNED", () => {
    expect(read("components/landing/HostedSection.tsx")).toMatch(/>PLANNED</);
  });

  it("keeps the honest 'no payment provider' fallback", () => {
    const src = read("components/dashboard/PaymentsPanel.tsx");
    expect(src).toContain('id="noPaymentNotice"');
    expect(src).toContain("NO PAYMENT PROVIDER YET");
  });

  it("shows the 'not launched' notice when no gateway resolves", () => {
    expect(read("components/dashboard/DashboardApp.tsx")).toContain("Not launched yet.");
  });
});

describe("two-credential model", () => {
  it("labels the unlock code and states it is not an API key", () => {
    const reveal = read("components/dashboard/RevealViews.tsx");
    expect(reveal).toMatch(/16-digit unlock code/i);
    expect(reveal).toContain("This is NOT an API key.");
  });

  it("sends the unlock code only as X-Unlock-Code and the key only as X-API-Key", () => {
    const gw = read("lib/gateway.ts");
    expect(gw).toContain('headers["X-Unlock-Code"] = unlockCode');
    expect(gw).toContain('headers["X-API-Key"] = apiKey');
    for (const f of SOURCES) {
      expect(read(f), f).not.toMatch(/\["X-API-Key"\]\s*=\s*unlock/i);
    }
  });

  it("blocks unlock codes in the playground before any request", () => {
    const pg = read("components/dashboard/PlaygroundPanel.tsx");
    expect(pg).toContain("looksLikeUnlockCode");
    expect(pg).toContain("Refusing to send a 16-digit unlock code");
    expect(pg).toMatch(/x-credits-remaining/);
    expect(pg).toMatch(/x-cache/);
  });

  it("wires packs, checkout and sandbox settlement", () => {
    const pay = read("components/dashboard/PaymentsPanel.tsx");
    for (const route of ["/v1/payments/packs", "/v1/payments/checkout", "/v1/payments/sandbox/"]) {
      expect(pay).toContain(route);
    }
  });
});

describe("content", () => {
  it("covers the four connectors", () => {
    expect(SAMPLES.map((s) => s.id)).toEqual(["instagram", "youtube", "linkedin", "tiktok"]);
    expect(STATS.connectors).toBe(4);
    expect(STATS.tests).toBe(171);
    expect(read("components/landing/ConnectorsSection.tsx")).toContain("Four services.");
  });

  it("includes the YouTube sample and its 2-credit cost", () => {
    const yt = SAMPLES.find((s) => s.id === "youtube");
    expect(yt?.label).toContain("/v1/youtube/@mkbhd/posts?limit=2");
    expect(JSON.stringify(yt?.json)).toContain("innertube_browse");
    expect(COSTS.some(([name, cost]) => /YouTube/.test(name) && cost === 2)).toBe(true);
  });
});

describe("zero external requests", () => {
  it("has no CDN, web font or remote asset in the source", () => {
    for (const f of SOURCES) {
      const src = read(f);
      expect(src, f).not.toMatch(/<script[^>]+src=["']https?:/i);
      expect(src, f).not.toMatch(/<link[^>]+href=["']https?:/i);
      expect(src, f).not.toMatch(/<img[^>]+src=["']https?:/i);
      expect(src, f).not.toMatch(/@import\s+url\(/i);
      expect(src, f).not.toMatch(/next\/font/);
      expect(src, f).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
    }
  });

  it("does not use dangerouslySetInnerHTML except for the theme bootstrap", () => {
    const offenders = SOURCES.filter((f) => /dangerouslySetInnerHTML/.test(read(f)));
    expect(offenders).toEqual(["app/layout.tsx"]);
  });
});
