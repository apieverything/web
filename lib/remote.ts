export type Remote<T> = { status: "loading" } | { status: "ok"; data: T } | { status: "error"; message: string };

export const loading = { status: "loading" } as const;

export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

export type MessageKind = "ok" | "err" | "info";

export interface Message {
  kind: MessageKind;
  text: string;
}
