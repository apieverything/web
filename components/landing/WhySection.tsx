import { IconLock, IconPower, IconShapes } from "@/components/ui/Icons";
import { Section, SectionHead } from "@/components/ui/Section";

const CARDS = [
  {
    icon: IconLock,
    title: "Paid by default",
    text: "Official APIs are gated, metered, or reserved for partners. A hobby project gets a bill before it gets a single request.",
    tag: "vendor lock-in",
  },
  {
    icon: IconShapes,
    title: "Every shape is different",
    text: "Four services, four auth flows, four response formats, four error codes. The integration work is the actual product.",
    tag: "fragmentation",
  },
  {
    icon: IconPower,
    title: "Someone else's switch",
    text: "A hosted scraper can disappear, change pricing, or get taken down. Your application shouldn't have a single point of failure that isn't yours.",
    tag: "no sovereignty",
  },
] as const;

export function WhySection() {
  return (
    <Section id="why">
      <SectionHead
        eyebrow="Why"
        title="The data is public."
        muted="The access isn't."
        lede="Some of the most useful data on the web sits behind a paywall, a partner programme, or no API at all. We think that's a design flaw worth fixing — with infrastructure you own."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {CARDS.map(({ icon: Icon, title, text, tag }) => (
          <article key={title} className="card card-border bg-base-100 transition-colors hover:border-primary/40">
            <div className="card-body gap-3">
              <span className="grid size-10 place-items-center rounded-field bg-primary/12 text-primary">
                <Icon />
              </span>
              <h3 className="card-title text-lg">{title}</h3>
              <p className="text-sm leading-relaxed text-base-content/70">{text}</p>
              <div className="card-actions">
                <span className="badge badge-ghost badge-sm font-mono">{tag}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <figure className="mt-14 rounded-box border border-base-content/10 bg-base-200 p-8 sm:p-10">
        <blockquote className="text-balance text-xl font-medium leading-snug sm:text-2xl">
          “The code is a commons. Hosting is a service. Payment is funding — never a condition of access.”
        </blockquote>
        <figcaption className="mt-4 text-sm text-base-content/55">— the project&apos;s first rule</figcaption>
      </figure>
    </Section>
  );
}
