"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONNECTORS_URL } from "@/lib/config";
import { IconGithub, IconMenu } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const LINKS = [
  { href: "/#why", id: "why", label: "Why" },
  { href: "/#connectors", id: "connectors", label: "Connectors" },
  { href: "/#interface", id: "interface", label: "Interface" },
  { href: "/#run", id: "run", label: "Self-host" },
  { href: "/#hosted", id: "hosted", label: "Hosted" },
] as const;

export function SiteHeader() {
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-base-content/10 bg-base-100/80 backdrop-blur-md">
      <div className="navbar mx-auto max-w-6xl px-5 sm:px-8">
        <div className="navbar-start">
          <div className="dropdown lg:hidden">
            <button type="button" tabIndex={0} className="btn btn-ghost btn-sm btn-square" aria-label="Open menu">
              <IconMenu width={18} height={18} />
            </button>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-10 mt-3 w-56 rounded-box border border-base-content/10 bg-base-100 p-2 shadow-lg"
            >
              {LINKS.map((l) => (
                <li key={l.id}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <Logo />
        </div>

        <nav className="navbar-center hidden lg:flex" aria-label="Main navigation">
          <ul className="menu menu-horizontal gap-1 px-1 text-sm">
            {LINKS.map((l) => (
              <li key={l.id}>
                <Link href={l.href} className={active === l.id ? "menu-active" : ""}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar-end gap-1">
          <ThemeToggle />
          <a
            className="btn btn-ghost btn-sm hidden sm:inline-flex"
            href={CONNECTORS_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconGithub /> Source
          </a>
          <Link href="/dashboard/" className="btn btn-primary btn-sm">
            Dashboard
          </Link>
        </div>
      </div>
    </header>
  );
}
