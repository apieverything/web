import type { Message } from "@/lib/remote";

const KIND_CLASS: Record<Message["kind"], string> = {
  ok: "alert-success",
  err: "alert-error",
  info: "alert-info",
};

/** Inline status message built on the daisyUI `alert` component. */
export function Notice({ message, id }: { message: Message | null; id?: string }) {
  if (!message) return null;
  return (
    <div
      id={id}
      role={message.kind === "err" ? "alert" : "status"}
      className={`alert alert-soft ${KIND_CLASS[message.kind]} mt-3 text-sm`}
    >
      <span className="break-words">{message.text}</span>
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-base-content/60">
      <span className="loading loading-spinner loading-xs" aria-hidden="true" />
      {label ?? "Checking…"}
    </span>
  );
}

export function PanelTitle({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <h2 className="card-title text-xs font-semibold uppercase tracking-[0.16em] text-base-content/60">
      {children}
      {sub && <span className="font-normal normal-case tracking-normal text-base-content/45">· {sub}</span>}
    </h2>
  );
}

/** Button that shows a spinner and a busy label while a promise is pending. */
export function BusyButton({
  busy,
  busyLabel,
  children,
  className = "btn btn-primary",
  ...rest
}: {
  busy: boolean;
  busyLabel: string;
  children: React.ReactNode;
  className?: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  return (
    <button type="button" className={className} {...rest} disabled={busy || rest.disabled}>
      {busy ? (
        <>
          <span className="loading loading-spinner loading-xs" aria-hidden="true" /> {busyLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
