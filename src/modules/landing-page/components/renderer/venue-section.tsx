import type { SectionOfType } from "@/lib/validations/landing-page";
import { SectionWrapper } from "./section-wrapper";

export function VenueSection({ section }: { section: SectionOfType<"VENUE"> }) {
  const { details, mapUrl } = section.content;
  return (
    <SectionWrapper title={section.title}>
      {details && <p className="whitespace-pre-line leading-relaxed text-[var(--muted)]">{details}</p>}
      {mapUrl && (
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="mt-4 inline-block rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-[var(--on-brand)]"
        >
          View on map
        </a>
      )}
    </SectionWrapper>
  );
}
