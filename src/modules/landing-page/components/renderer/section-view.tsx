import type { LandingSection } from "@/lib/validations/landing-page";
import { AboutSection } from "./about-section";
import { ContactSection } from "./contact-section";
import { FaqsSection } from "./faqs-section";
import { ScheduleSection } from "./schedule-section";
import { SpeakersSection } from "./speakers-section";
import { SponsorsSection } from "./sponsors-section";
import { VenueSection } from "./venue-section";

export function SectionView({ section }: { section: LandingSection }) {
  switch (section.type) {
    case "ABOUT":
      return <AboutSection section={section} />;
    case "SCHEDULE":
      return <ScheduleSection section={section} />;
    case "SPEAKERS":
      return <SpeakersSection section={section} />;
    case "SPONSORS":
      return <SponsorsSection section={section} />;
    case "VENUE":
      return <VenueSection section={section} />;
    case "FAQS":
      return <FaqsSection section={section} />;
    case "CONTACT":
      return <ContactSection section={section} />;
  }
}
