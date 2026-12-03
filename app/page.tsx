import { ConnectorsSection } from "@/components/landing/ConnectorsSection";
import { FinaleSection } from "@/components/landing/FinaleSection";
import { Hero } from "@/components/landing/Hero";
import { HostedSection } from "@/components/landing/HostedSection";
import { InterfaceSection } from "@/components/landing/InterfaceSection";
import { PrinciplesSection } from "@/components/landing/PrinciplesSection";
import { SelfHostSection } from "@/components/landing/SelfHostSection";
import { WhySection } from "@/components/landing/WhySection";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <WhySection />
        <ConnectorsSection />
        <InterfaceSection />
        <SelfHostSection />
        <HostedSection />
        <PrinciplesSection />
        <FinaleSection />
      </main>
      <SiteFooter />
    </>
  );
}
