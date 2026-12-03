import type { ReactNode } from "react";

interface SectionProps {
  id?: string;
  alt?: boolean;
  children: ReactNode;
}

export function Section({ id, alt = false, children }: SectionProps) {
  return (
    <section id={id} className={`py-20 sm:py-28 ${alt ? "bg-base-200" : ""}`}>
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">{children}</div>
    </section>
  );
}

interface SectionHeadProps {
  eyebrow?: string;
  title: ReactNode;
  muted?: ReactNode;
  lede?: ReactNode;
}

export function SectionHead({ eyebrow, title, muted, lede }: SectionHeadProps) {
  return (
    <div className="mb-12 grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-end">
      <div>
        {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>}
        <h2 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
          {title}
          {muted && (
            <>
              <br />
              <span className="text-base-content/50">{muted}</span>
            </>
          )}
        </h2>
      </div>
      {lede && <p className="text-pretty text-base leading-relaxed text-base-content/70 sm:text-lg">{lede}</p>}
    </div>
  );
}
