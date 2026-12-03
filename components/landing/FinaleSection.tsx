import Link from "next/link";
import { CONNECTORS_URL } from "@/lib/config";
import { IconExternal } from "@/components/ui/Icons";

export function FinaleSection() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div className="bg-hero absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-3xl px-5 text-center sm:px-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Ready when you are</p>
        <h2 className="text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
          Stop asking
          <br />
          for permission.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-lg text-base-content/70">
          Clone it, run it, fork it, keep it. The only thing we ask is that you credit{" "}
          <strong className="text-base-content">API Everything</strong> if you build on it.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a className="btn btn-primary btn-lg" href={CONNECTORS_URL} target="_blank" rel="noopener noreferrer">
            Get the code <IconExternal />
          </a>
          <Link className="btn btn-outline btn-lg" href="/#run">
            Read the quickstart
          </Link>
          <Link className="btn btn-outline btn-lg" href="/dashboard/">
            Open the dashboard
          </Link>
        </div>
      </div>
    </section>
  );
}
