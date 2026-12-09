"use client";

import type { LandingSection } from "@/lib/validations/landing-page";
import { AboutEditor } from "./section-editors/about-editor";
import { ContactEditor } from "./section-editors/contact-editor";
import { FaqsEditor } from "./section-editors/faqs-editor";
import { ScheduleEditor } from "./section-editors/schedule-editor";
import { SpeakersEditor } from "./section-editors/speakers-editor";
import { SponsorsEditor } from "./section-editors/sponsors-editor";
import { VenueEditor } from "./section-editors/venue-editor";

interface SectionEditorViewProps {
  section: LandingSection;
  eventId: string;
  onChange: (section: LandingSection) => void;
}

export function SectionEditorView({ section, eventId, onChange }: SectionEditorViewProps) {
  switch (section.type) {
    case "ABOUT":
      return <AboutEditor section={section} eventId={eventId} onChange={onChange} />;
    case "SCHEDULE":
      return <ScheduleEditor section={section} eventId={eventId} onChange={onChange} />;
    case "SPEAKERS":
      return <SpeakersEditor section={section} eventId={eventId} onChange={onChange} />;
    case "SPONSORS":
      return <SponsorsEditor section={section} eventId={eventId} onChange={onChange} />;
    case "VENUE":
      return <VenueEditor section={section} eventId={eventId} onChange={onChange} />;
    case "FAQS":
      return <FaqsEditor section={section} eventId={eventId} onChange={onChange} />;
    case "CONTACT":
      return <ContactEditor section={section} eventId={eventId} onChange={onChange} />;
  }
}
