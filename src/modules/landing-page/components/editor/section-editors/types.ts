import type { LandingSection, SectionOfType, SectionType } from "@/lib/validations/landing-page";

export interface SectionEditorProps<T extends SectionType> {
  section: SectionOfType<T>;
  eventId: string;
  onChange: (section: LandingSection) => void;
}
