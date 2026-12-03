import Link from "next/link";
import { CONNECTORS_URL, DOCS_URL, LICENSE_URL, REPO_URL, WEB_URL } from "@/lib/config";
import { Logo } from "@/components/ui/Logo";

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a className="link link-hover" href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-base-content/10 bg-base-200">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm text-base-content/60">Every service. One API. Yours.</p>
        </div>
        <nav className="flex flex-col gap-2 text-sm" aria-label="Project">
          <span className="footer-title opacity-60">Project</span>
          <Link className="link link-hover" href="/#connectors">
            Connectors
          </Link>
          <Link className="link link-hover" href="/#interface">
            Interface
          </Link>
          <Link className="link link-hover" href="/#run">
            Self-host
          </Link>
          <Link className="link link-hover" href="/#hosted">
            Hosted
          </Link>
        </nav>
        <nav className="flex flex-col gap-2 text-sm" aria-label="Repositories">
          <span className="footer-title opacity-60">Repos</span>
          <Ext href={CONNECTORS_URL}>connectors</Ext>
          <Ext href={REPO_URL}>core</Ext>
          <Ext href={WEB_URL}>web</Ext>
          <Ext href={DOCS_URL}>docs</Ext>
        </nav>
        <nav className="flex flex-col gap-2 text-sm" aria-label="Legal">
          <span className="footer-title opacity-60">Legal</span>
          <Ext href={LICENSE_URL}>MIT + attribution</Ext>
          <Link className="link link-hover" href="/#principles">
            Principles
          </Link>
          <Link className="link link-hover" href="/#hosted">
            Data policy
          </Link>
        </nav>
      </div>
      <div className="border-t border-base-content/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-base-content/55 sm:flex-row sm:justify-between sm:px-8">
          <span>© {year} API Everything · MIT License with attribution notice</span>
          <span>No cookies. No trackers. No external requests.</span>
        </div>
      </div>
    </footer>
  );
}
