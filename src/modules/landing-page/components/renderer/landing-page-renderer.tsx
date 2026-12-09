import type { CSSProperties, ReactNode } from "react";

/** React styles accept CSS custom properties, which CSSProperties does not list. */
type ThemeStyle = CSSProperties & Record<`--${string}`, string>;

import { getReadableTextColor } from "@/lib/color";
import { formatDate } from "@/lib/format";
import type { LandingPageConfig } from "@/lib/validations/landing-page";
import { SafeImage } from "./safe-image";
import { SectionView } from "./section-view";

export interface LandingEventInfo {
  name: string;
  category: string;
  date: Date;
  startTime: string;
  endTime: string;
  mode: "ONLINE" | "OFFLINE";
  venue: string | null;
  bannerUrl: string | null;
  logoUrl: string | null;
}

/** Picks only the fields a landing page displays, so nothing else is ever passed along to the page. */
export function toLandingEventInfo(event: LandingEventInfo): LandingEventInfo {
  const { name, category, date, startTime, endTime, mode, venue, bannerUrl, logoUrl } = event;
  return { name, category, date, startTime, endTime, mode, venue, bannerUrl, logoUrl };
}

interface LandingPageRendererProps {
  event: LandingEventInfo;
  config: LandingPageConfig;
  /** Slot for the registration area (ticket picker and form), supplied by the public page. */
  registrationSlot?: ReactNode;
}

const FONT_STACKS = {
  sans: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, 'Times New Roman', ui-serif, serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
} as const;

const APPEARANCE_VARS = {
  light: { "--page-bg": "#ffffff", "--text": "#0f172a", "--muted": "#475569", "--surface": "#f1f5f9" },
  dark: { "--page-bg": "#0b1020", "--text": "#f1f5f9", "--muted": "#94a3b8", "--surface": "#1a2236" },
} as const;

/**
 * The one component that draws a landing page. The editor preview, the full-page preview and
 * the public event page all use it, so what organizers preview is exactly what visitors see.
 */
export function LandingPageRenderer({ event, config, registrationSlot }: LandingPageRendererProps) {
  const { theme, hero, sections } = config;
  const style: ThemeStyle = {
    ...APPEARANCE_VARS[theme.appearance],
    "--brand": theme.primaryColor,
    "--on-brand": getReadableTextColor(theme.primaryColor),
    fontFamily: FONT_STACKS[theme.font],
    backgroundColor: "var(--page-bg)",
    color: "var(--text)",
  };

  const bannerUrl = hero.imageUrl || event.bannerUrl;
  const heading = hero.heading || event.name;

  return (
    <div style={style} className="min-h-full">
      <header className="relative bg-[var(--brand)] text-[var(--on-brand)]">
        {bannerUrl && (
          <SafeImage src={bannerUrl} alt="" size={1200} className="absolute inset-0 h-full w-full object-cover opacity-40" />
        )}
        <div className="relative mx-auto max-w-4xl px-4 py-14 sm:py-20">
          {event.logoUrl && <SafeImage src={event.logoUrl} alt={`${event.name} logo`} size={64} className="mb-4 h-16 w-16 rounded-xl object-cover" />}
          <p className="text-sm font-semibold uppercase tracking-wide opacity-90">{event.category}</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">{heading}</h1>
          {hero.subheading && <p className="mt-3 max-w-2xl text-lg opacity-95">{hero.subheading}</p>}
          <ul className="mt-6 flex flex-wrap gap-2 text-sm font-medium">
            <li className="rounded-full bg-black/25 px-3 py-1">{formatDate(event.date)}</li>
            <li className="rounded-full bg-black/25 px-3 py-1">
              {event.startTime} - {event.endTime}
            </li>
            <li className="rounded-full bg-black/25 px-3 py-1">{event.mode === "ONLINE" ? "Online" : event.venue ?? "Offline"}</li>
          </ul>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6">
        {sections.map((section) => (
          <SectionView key={section.id} section={section} />
        ))}
        {registrationSlot && <div className="py-8">{registrationSlot}</div>}
      </main>
    </div>
  );
}
