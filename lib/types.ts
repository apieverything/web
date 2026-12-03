/** Shapes returned by the `core` gateway. Only the fields the UI reads are typed. */

export interface SignupResponse {
  unlockCode?: string;
  credits?: number;
}

export interface KeyCreated {
  apiKey?: string;
}

export interface ApiKeyRow {
  keyId: string;
  name: string;
  hint: string;
  revoked?: boolean;
  createdAt?: string;
  lastUsedAt?: string | null;
}

export interface KeysResponse {
  keys?: ApiKeyRow[];
}

export interface UsageResponse {
  credits?: number;
  rateLimitRemaining?: number | string;
  activeApiKeys?: number;
  accountHash?: string;
}

export interface ServiceStatus {
  service: string;
  ok: boolean;
  latencyMs?: number;
}

export interface StatusResponse {
  services?: ServiceStatus[];
  checkedAt: string;
  healthy: number;
  total: number;
  cached?: boolean;
}

export interface Pack {
  id: string;
  name?: string;
  credits: number;
  priceUsd: number | string;
}

export interface PacksResponse {
  enabled?: boolean;
  mode?: string;
  packs?: Pack[];
}

export interface Invoice {
  invoiceId: string;
  status?: string;
  mode?: string;
  credits?: number;
  checkoutUrl?: string;
  voucherCode?: string;
  pack?: Pack;
  redeemed?: boolean;
}

export interface SettleResponse {
  voucherCode?: string;
  credits?: number;
}

export interface RedeemResponse {
  added?: number;
  credits: number;
}
