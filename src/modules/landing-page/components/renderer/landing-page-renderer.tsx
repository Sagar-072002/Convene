import { CalendarDays, CalendarPlus, Clock, Globe, MapPin } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

/** React styles accept CSS custom properties, which CSSProperties does not list. */
type ThemeStyle = CSSProperties & Record<`--${string}`, string>;

import { CopyLinkButton } from "@/components/ui/copy-link-button";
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
  /** Public-page extras: a calendar download and a shareable link. Left out in previews. */
  extras?: { calendarHref: string; shareUrl: string };
}

const FONT_STACKS = {
  sans: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, 'Times New Roman', ui-serif, serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
} as const;

const APPEARANCE_VARS = {
  light: { "--page-bg": "#ffffff", "--text": "#1c1917", "--muted": "#57534e", "--surface": "#faf9f7", "--border": "#e7e5e0" },
  dark: { "--page-bg": "#111514", "--text": "#f5f5f4", "--muted": "#a8a29e", "--surface": "#1a201f", "--border": "#2b3331" },
} as const;

/**
 * The one component that draws a landing page. The editor preview, the full-page preview and
 * the public event page all use it, so what organizers preview is exactly what visitors see.
 */
export function LandingPageRenderer({ event, config, registrationSlot, extras }: LandingPageRendererProps) {
  const { theme, hero, sections } = config;
  const style: ThemeStyle = {
    ...APPEARANCE_VARS[theme.appearance],
    "--brand": theme.primaryColor,
    "--brand-deep": `color-mix(in srgb, ${theme.primaryColor} 62%, #000000)`,
    "--on-brand": getReadableTextColor(theme.primaryColor),
    fontFamily: FONT_STACKS[theme.font],
    backgroundColor: "var(--page-bg)",
    color: "var(--text)",
  };

  const bannerUrl = hero.imageUrl || event.bannerUrl;
  const heading = hero.heading || event.name;
  // With a photo behind it, the heading is always white on a dark overlay; otherwise it follows the brand color.
  const heroText = bannerUrl ? "#ffffff" : "var(--on-brand)";
  const where = event.mode === "ONLINE" ? "Online event" : (event.venue ?? "Venue to be announced");

  const chips = [
    { icon: CalendarDays, text: formatDate(event.date) },
    { icon: Clock, text: `${event.startTime} - ${event.endTime}` },
    { icon: event.mode === "ONLINE" ? Globe : MapPin, text: where },
  ];

  return (
    <div style={style} className="min-h-full">
      <header className="relative isolate overflow-hidden" style={{ backgroundColor: "var(--brand-deep)", color: heroText }}>
        {bannerUrl && (
          <>
            <SafeImage src={bannerUrl} alt="" size={1200} className="absolute inset-0 -z-10 size-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-black/60" aria-hidden="true" />
          </>
        )}
        <div className="mx-auto max-w-4xl px-4 pb-14 pt-10 sm:pb-20 sm:pt-14">
          <div className="flex items-center gap-3">
            {event.logoUrl && <SafeImage src={event.logoUrl} alt={`${event.name} logo`} size={56} className="size-14 rounded-lg bg-white object-cover p-0.5" />}
            <span className="rounded border border-white/40 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider">{event.category}</span>
          </div>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">{heading}</h1>
          {hero.subheading && <p className="mt-4 max-w-2xl text-lg leading-relaxed opacity-90 sm:text-xl">{hero.subheading}</p>}
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {chips.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 rounded-md border border-white/35 px-3 py-1.5 text-sm font-medium">
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {registrationSlot && (
              <a href="#register" className="inline-flex items-center rounded-lg bg-white px-6 py-3 text-sm font-bold text-stone-900 transition hover:bg-stone-100">
                Register now
              </a>
            )}
            {extras && (
              <>
                <a href={extras.calendarHref} className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-4 py-3 text-sm font-semibold transition hover:bg-white/10">
                  <CalendarPlus className="size-4" aria-hidden="true" />
                  Add to calendar
                </a>
                <CopyLinkButton url={extras.shareUrl} label="Share" className="rounded-lg border border-white/40 px-4 py-3 text-sm font-semibold transition hover:bg-white/10" />
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pb-8">
        {sections.map((section) => (
          <SectionView key={section.id} section={section} />
        ))}
        {registrationSlot && <div className="py-8">{registrationSlot}</div>}
      </main>

      <footer className="border-t border-[var(--border)] py-8 text-center text-xs text-[var(--muted)]">
        <p>
          {event.name} · Hosted with <span className="font-semibold text-[var(--text)]">Convene</span>
        </p>
      </footer>
    </div>
  );
}
