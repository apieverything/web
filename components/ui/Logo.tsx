import Link from "next/link";

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <g transform="rotate(-12 32 32)" className="fill-primary-content">
        <rect x="12" y="18" width="9" height="28" rx="2" opacity=".45" />
        <rect x="27" y="18" width="9" height="28" rx="2" opacity=".75" />
        <rect x="42" y="18" width="9" height="28" rx="2" />
      </g>
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 font-semibold tracking-tight"
      aria-label="API Everything, home"
    >
      <LogoMark />
      <span className="text-[0.95rem]">
        API<span className="font-normal opacity-60"> Everything</span>
      </span>
    </Link>
  );
}
