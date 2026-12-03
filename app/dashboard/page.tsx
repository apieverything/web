import type { Metadata } from "next";
import Link from "next/link";
import { DashboardApp } from "@/components/dashboard/DashboardApp";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Create your account with a 16-digit unlock code, then create rotatable API keys. Check your PayAsYouGo quota, connector status and add credits with a prepaid voucher. No subscription, no identity.",
};

export default function DashboardPage() {
  const year = new Date().getFullYear();
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-base-content/10 bg-base-100/80 backdrop-blur-md">
        <div className="navbar mx-auto max-w-6xl px-5 sm:px-8">
          <div className="navbar-start gap-3">
            <Logo />
            <span className="badge badge-primary badge-soft badge-sm font-semibold tracking-wider">DASHBOARD</span>
          </div>
          <div className="navbar-end gap-1">
            <ThemeToggle />
            <Link href="/" className="btn btn-ghost btn-sm">
              ← Back to site
            </Link>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto min-h-[70vh] w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <DashboardApp />
      </main>

      <footer className="border-t border-base-content/10 bg-base-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-base-content/55 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {year} API Everything · MIT with attribution</span>
          <span>No cookies · No trackers · Your credentials stay in your browser</span>
          <Link className="link link-hover" href="/">
            Back to site
          </Link>
        </div>
      </footer>
    </>
  );
}
