import type { LandingPageConfig, LandingSection, SectionType } from "@/lib/validations/landing-page";

export const SECTION_LABELS: Record<SectionType, string> = {
  ABOUT: "About the Event",
  SCHEDULE: "Event Schedule",
  SPEAKERS: "Speakers / Guests",
  SPONSORS: "Sponsors",
  VENUE: "Venue Details",
  FAQS: "FAQs",
  CONTACT: "Contact Information",
};

export const FONT_LABELS = { sans: "Modern sans", serif: "Classic serif", mono: "Technical mono" } as const;

function newId(): string {
  return crypto.randomUUID();
}

export function createSection(type: SectionType): LandingSection {
  const base = { id: newId(), title: SECTION_LABELS[type] };
  switch (type) {
    case "ABOUT":
      return { ...base, type, content: { body: "", highlights: [] } };
    case "SCHEDULE":
      return { ...base, type, content: { items: [] } };
    case "SPEAKERS":
      return { ...base, type, content: { items: [] } };
    case "SPONSORS":
      return { ...base, type, content: { items: [] } };
    case "VENUE":
      return { ...base, type, content: { details: "", mapUrl: "" } };
    case "FAQS":
      return { ...base, type, content: { items: [] } };
    case "CONTACT":
      return { ...base, type, content: { email: "", phone: "", note: "" } };
  }
}

interface DefaultsSource {
  name: string;
  description: string;
  contactEmail: string;
  contactPhone: string | null;
}

/** Starting point for a new landing page: seeded from the event's own details. */
export function createDefaultLandingPage(event: DefaultsSource): LandingPageConfig {
  const about = createSection("ABOUT");
  if (about.type === "ABOUT") about.content.body = event.description;
  const contact = createSection("CONTACT");
  if (contact.type === "CONTACT") {
    contact.content.email = event.contactEmail;
    contact.content.phone = event.contactPhone ?? "";
  }

  return {
    template: "classic",
    hero: { heading: event.name, subheading: "", imageUrl: "" },
    theme: { primaryColor: "#4f46e5", font: "sans", appearance: "light" },
    sections: [about, createSection("SCHEDULE"), createSection("VENUE"), contact],
  };
}

/** Every uploaded image a landing page refers to, so files can be cleaned up when an event is deleted. */
export function collectUploadedImageUrls(config: LandingPageConfig): string[] {
  const urls: string[] = [config.hero.imageUrl];
  for (const section of config.sections) {
    if (section.type === "SPEAKERS") urls.push(...section.content.items.map((item) => item.imageUrl));
    if (section.type === "SPONSORS") urls.push(...section.content.items.map((item) => item.logoUrl));
  }
  return urls.filter(Boolean);
}
