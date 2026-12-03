/**
 * Build-time configuration (replaces the old assets/config.js).
 *
 * NEXT_PUBLIC_GATEWAY_URL stays EMPTY in the public repository: the hosted
 * tier is not launched, so the dashboard shows an honest notice instead of
 * faking account creation. Set it when building your own deployment, or use
 * `/dashboard?gateway=http://localhost:9000` at runtime.
 */
export const GATEWAY_URL: string = process.env.NEXT_PUBLIC_GATEWAY_URL ?? "";

export const REPO_URL = "https://github.com/apieverything/core";
export const CONNECTORS_URL = "https://github.com/apieverything/connectors";
export const DOCS_URL = "https://github.com/apieverything/docs";
export const WEB_URL = "https://github.com/apieverything/web";
export const LICENSE_URL = "https://github.com/apieverything/connectors/blob/master/LICENSE.md";

export const STARTER_CREDITS = 50;

/** Cost table shown in the dashboard: [label, credits]. */
export const COSTS: ReadonlyArray<readonly [string, number]> = [
  ["Instagram / TikTok posts", 3],
  ["YouTube videos / search / transcript", 2],
  ["LinkedIn aggregate signals", 2],
  ["LinkedIn people (blocked)", 5],
  ["Profile / job / company metadata", 1],
];

/** Credits value that fills the quota progress bar. */
export const QUOTA_BAR_MAX = 5000;
