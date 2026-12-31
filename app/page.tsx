import { Faq } from "@/components/landing/faq";
import { Hero } from "@/components/landing/hero";
import { HowToPlay } from "@/components/landing/how-to-play";
import { LegacyLinks } from "@/components/landing/legacy-links";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export default function HomePage() {
  return (
    <>
      <LegacyLinks />
      <a className="skip" href="#launch">Skip to today&apos;s mission</a>
      <SiteHeader />
      <main>
        <Hero />
        <HowToPlay />
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
