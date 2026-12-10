import { MapPin } from "lucide-react";

import type { SectionOfType } from "@/lib/validations/landing-page";
import { SectionWrapper } from "./section-wrapper";

export function VenueSection({ section }: { section: SectionOfType<"VENUE"> }) {
  const { details, mapUrl } = section.content;
  return (
    <SectionWrapper title={section.title}>
      <div className="flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:flex-row sm:items-start">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)] text-[var(--on-brand)]" aria-hidden="true">
          <MapPin className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          {details && <p className="whitespace-pre-line leading-relaxed text-[var(--muted)]">{details}</p>}
          {mapUrl && (
            <a href={mapUrl} target="_blank" rel="noopener noreferrer nofollow" className="mt-4 inline-flex rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-[var(--on-brand)] transition-opacity hover:opacity-90">
              View on map
            </a>
          )}
        </div>
      </div>
    </SectionWrapper>
  );
}
