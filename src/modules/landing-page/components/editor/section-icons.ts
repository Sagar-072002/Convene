import { CalendarClock, HelpCircle, Info, Mic2, MapPin, Handshake, Phone, type LucideIcon } from "lucide-react";

import type { SectionType } from "@/lib/validations/landing-page";

export const SECTION_ICONS: Record<SectionType, LucideIcon> = {
  ABOUT: Info,
  SCHEDULE: CalendarClock,
  SPEAKERS: Mic2,
  SPONSORS: Handshake,
  VENUE: MapPin,
  FAQS: HelpCircle,
  CONTACT: Phone,
};
