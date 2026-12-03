import { Section, SectionHead } from "@/components/ui/Section";

const ROUTES = [
  { path: "/health", desc: "liveness + proxy/session state" },
  { path: "/v1/session", desc: "account verification" },
  { path: "/v1/diagnostics", desc: "test every data source" },
  { path: "/v1/proxies", desc: "proxy health results" },
  { path: "/openapi.yaml", desc: "full API schema" },
] as const;

const FLOW = [
  { icon: "▣", title: "Your app", sub: "anything, any language", core: false },
  { icon: "⬡", title: "API Everything", sub: "one consistent shape", core: true },
  { icon: "⌁", title: "Connector", sub: "independent service", core: false },
  { icon: "◉", title: "External service", sub: "no API required", core: false },
] as const;

export function InterfaceSection() {
  return (
    <Section id="interface">
      <SectionHead
        eyebrow="Interface"
        title="Learn it once."
        muted="Use it everywhere."
        lede="Every connector exposes the same operational surface. Swap the service name in the path — the rest of your code stays untouched."
      />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="code-surface overflow-hidden rounded-box border border-base-content/15">
          <p className="border-b border-white/10 px-4 py-2.5 font-mono text-xs opacity-60">
            # the same request shape, four services
          </p>
          <pre className="overflow-x-auto p-4 font-mono text-[0.8rem] leading-relaxed">
            <code>
              <span className="tok-dim">curl</span> <span className="tok-str">&quot;http://localhost:3000/v1/</span>
              <span className="tok-key">instagram</span>
              <span className="tok-str">/kametolol/posts?limit=12&quot;</span>
              {"\n"}
              <span className="tok-dim">curl</span> <span className="tok-str">&quot;http://localhost:3000/v1/</span>
              <span className="tok-key">youtube</span>
              <span className="tok-str">/@mkbhd/posts?limit=12&quot;</span>
              {"\n"}
              <span className="tok-dim">curl</span> <span className="tok-str">&quot;http://localhost:3000/v1/</span>
              <span className="tok-key">linkedin</span>
              <span className="tok-str">/jobs/search?keywords=python&amp;location=France&quot;</span>
              {"\n"}
              <span className="tok-dim">curl</span> <span className="tok-str">&quot;http://localhost:3000/v1/</span>
              <span className="tok-key">tiktok</span>
              <span className="tok-str">/khaby.lame&quot;</span>
            </code>
          </pre>
        </div>

        <ul className="divide-y divide-base-content/10 rounded-box border border-base-content/10 bg-base-100">
          {ROUTES.map((r) => (
            <li key={r.path} className="flex items-center gap-3 px-4 py-3">
              <span className="badge badge-primary badge-soft badge-sm font-mono">GET</span>
              <code className="font-mono text-sm">{r.path}</code>
              <span className="ml-auto text-right text-xs text-base-content/60">{r.desc}</span>
            </li>
          ))}
        </ul>
      </div>

      <ol
        className="mt-14 grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]"
        aria-label="Architecture diagram"
      >
        {FLOW.map((node, i) => (
          <li key={node.title} className="contents">
            <div
              className={`flex flex-col items-center gap-1 rounded-box border p-5 text-center ${
                node.core ? "border-primary bg-primary/10" : "border-base-content/10 bg-base-100"
              }`}
            >
              <span className={`text-2xl ${node.core ? "text-primary" : "text-base-content/60"}`} aria-hidden="true">
                {node.icon}
              </span>
              <strong className="text-sm">{node.title}</strong>
              <small className="text-xs text-base-content/60">{node.sub}</small>
            </div>
            {i < FLOW.length - 1 && (
              <span className="hidden items-center justify-center text-base-content/30 md:flex" aria-hidden="true">
                →
              </span>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-5 text-center text-sm text-base-content/60">
        All of it runs on hardware you control. There is no hosted component in the loop unless you opt in.
      </p>
    </Section>
  );
}
