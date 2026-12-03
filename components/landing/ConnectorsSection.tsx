import { Section, SectionHead } from "@/components/ui/Section";
import { ConnectorExplorer } from "./ConnectorExplorer";

const FEATURES = [
  {
    title: "Anonymous by default",
    text: "Instagram posts, YouTube videos & transcripts, LinkedIn jobs and TikTok profiles resolve with no account, no API key and no proxy configured.",
  },
  {
    title: "Strategy chains",
    text: "When an upstream endpoint is retired or throttled, independent sources take over. Selectors and doc_ids are configurable from .env.",
  },
  {
    title: "Optional proxies",
    text: "Bare user:pass@host:port credentials, rotation, startup liveness/country/latency probes, and a direct-vs-proxy comparison.",
  },
  {
    title: "Data policy",
    text: "LinkedIn people profiles are opt-in and self-host only. The public surface serves jobs, companies and aggregate counts.",
  },
] as const;

export function ConnectorsSection() {
  return (
    <Section id="connectors" alt>
      <SectionHead
        eyebrow="Connectors"
        title="Four services."
        muted="One contract."
        lede="Each connector is an independent HTTP service with the same routes, the same response shapes, the same logs and the same deployment story. Click one to see a real response."
      />
      <ConnectorExplorer />
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-box border border-base-content/10 bg-base-100 p-5">
            <h3 className="text-sm font-semibold text-primary">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-base-content/70">{f.text}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
