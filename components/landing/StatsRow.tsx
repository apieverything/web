"use client";

import { useEffect, useRef, useState } from "react";
import { STATS } from "@/lib/data";

/**
 * Counts up from 0 to `target` once `start` is true. `null` means "not
 * animating": the final value is shown (SSR, no JS, reduced motion).
 */
function useCountUp(target: number, start: boolean, duration = 900): number {
  const [animated, setAnimated] = useState<number | null>(null);
  useEffect(() => {
    if (!start || target === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / duration, 1);
      setAnimated(p >= 1 ? null : Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, target, duration]);
  return animated ?? target;
}

function Stat({ target, label, started }: { target: number; label: string; started: boolean }) {
  const value = useCountUp(target, started);
  return (
    <div className="stat place-items-start px-5 py-4">
      <div className="stat-value tabular text-3xl text-base-content">{value}</div>
      <div className="stat-desc text-sm">{label}</div>
    </div>
  );
}

export function StatsRow() {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="stats mt-16 w-full grid-cols-2 overflow-hidden rounded-box border border-base-content/10 bg-base-100/60 backdrop-blur sm:grid-cols-4"
    >
      <Stat target={STATS.connectors} label="live connectors" started={started} />
      <Stat target={STATS.tests} label="offline tests" started={started} />
      <Stat target={STATS.paidDependencies} label="paid dependencies" started={started} />
      <div className="stat place-items-start px-5 py-4">
        <div className="stat-value text-3xl text-primary">MIT</div>
        <div className="stat-desc text-sm">forever open source</div>
      </div>
    </div>
  );
}
