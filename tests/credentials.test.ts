import { describe, expect, it } from "vitest";
import { looksLikeUnlockCode } from "@/lib/storage";
import { cleanUnlockCode, formatUnlockCode, maskUnlockCode, quotaPercent } from "@/lib/format";

describe("unlock code guard (never sent as X-API-Key)", () => {
  it("blocks a bare 16-digit code", () => {
    expect(looksLikeUnlockCode("1234567812345678")).toBe(true);
  });

  it("blocks codes pasted with spaces or hyphens", () => {
    expect(looksLikeUnlockCode("1234 5678 1234 5678")).toBe(true);
    expect(looksLikeUnlockCode("1234-5678-1234-5678")).toBe(true);
  });

  it("blocks the unlock code currently stored in the browser", () => {
    expect(looksLikeUnlockCode("abcdef", "abcdef")).toBe(true);
  });

  it("allows real ae_ API keys, even uppercase prefix", () => {
    expect(looksLikeUnlockCode("ae_9f8a7b6c5d4e3f2a1b0c")).toBe(false);
    expect(looksLikeUnlockCode("AE_9f8a7b6c")).toBe(false);
  });

  it("does not block empty input or unrelated strings", () => {
    expect(looksLikeUnlockCode("")).toBe(false);
    expect(looksLikeUnlockCode("   ")).toBe(false);
    expect(looksLikeUnlockCode("some-token", "1234567812345678")).toBe(false);
  });

  it("does not treat a 15 or 17 digit number as an unlock code", () => {
    expect(looksLikeUnlockCode("123456781234567")).toBe(false);
    expect(looksLikeUnlockCode("12345678123456789")).toBe(false);
  });
});

describe("format helpers", () => {
  it("cleans, formats and masks unlock codes", () => {
    expect(cleanUnlockCode("1234 5678-1234 5678 99")).toBe("1234567812345678");
    expect(formatUnlockCode("1234567812345678")).toBe("1234 5678 1234 5678");
    expect(maskUnlockCode("1234567812345678")).toBe("•••• •••• •••• 5678");
  });

  it("keeps the quota bar between 2% and 100%", () => {
    expect(quotaPercent(0, 5000)).toBe(2);
    expect(quotaPercent(50, 5000)).toBe(2);
    expect(quotaPercent(2500, 5000)).toBe(50);
    expect(quotaPercent(999999, 5000)).toBe(100);
    expect(quotaPercent(Number.NaN, 5000)).toBe(0);
  });
});
