import Link from "next/link";
import { IconArrowUpRight } from "@/components/ui/Icons";
import { StatsRow } from "./StatsRow";
import { Terminal } from "./Terminal";

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="bg-hero absolute inset-0" aria-hidden="true" />
      <div className="bg-grid absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <Link
          href="/dashboard/"
          className="group mx-auto mb-12 flex max-w-3xl flex-wrap items-center gap-x-3 gap-y-1 rounded-box border border-primary/30 bg-primary/10 px-4 py-3 text-sm transition-colors hover:bg-primary/15"
        >
          <span className="badge badge-primary badge-sm font-semibold">Hosted preview</span>
          <span className="font-medium">Can&apos;t host API Everything? Get it run by us!</span>
          <span className="hidden text-base-content/60 md:inline">
            One account, rotatable API keys, pay-as-you-go credits.
          </span>
          <IconArrowUpRight
            className="ml-auto transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            width={18}
            height={18}
          />
        </Link>

        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <div className="mb-6 flex flex-wrap gap-2">
              <span className="badge badge-outline badge-primary gap-1.5">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" /> Open source
              </span>
              <span className="badge badge-outline">Self-hostable</span>
              <span className="badge badge-outline">MIT</span>
            </div>
            <h1 className="text-balance text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Every service.
              <br />
              One API.
              <br />
              <span className="text-primary">Yours.</span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-base-content/70">
              The services that have no free API — turned into one consistent HTTP interface, running on{" "}
              <em className="not-italic font-medium text-base-content">your</em> machine. No vendor key. No quota. No
              intermediary you have to trust.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/#run" className="btn btn-primary btn-lg">
                Self-host it — free
              </Link>
              <Link href="/#connectors" className="btn btn-outline btn-lg">
                Explore connectors
              </Link>
            </div>
            <p className="mt-5 font-mono text-sm text-base-content/55">
              git clone → docker compose up → curl. Three steps, no account.
            </p>
          </div>

          <Terminal />
        </div>

        <StatsRow />
      </div>
    </section>
  );
}
