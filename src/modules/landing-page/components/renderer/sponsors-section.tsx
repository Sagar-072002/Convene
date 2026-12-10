import type { SectionOfType } from "@/lib/validations/landing-page";
import { SafeImage } from "./safe-image";
import { SectionWrapper } from "./section-wrapper";

export function SponsorsSection({ section }: { section: SectionOfType<"SPONSORS"> }) {
  return (
    <SectionWrapper title={section.title}>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {section.content.items.map((sponsor, index) => {
          const content = (
            <>
              {sponsor.logoUrl ? <SafeImage src={sponsor.logoUrl} alt={sponsor.name} size={96} className="h-14 w-auto max-w-full object-contain" /> : null}
              <span className="text-sm font-semibold">{sponsor.name}</span>
            </>
          );
          const className = "flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-center transition-transform";
          return sponsor.websiteUrl ? (
            <a key={index} href={sponsor.websiteUrl} target="_blank" rel="noopener noreferrer nofollow" className={`${className} hover:-translate-y-0.5`}>
              {content}
            </a>
          ) : (
            <div key={index} className={className}>
              {content}
            </div>
          );
        })}
      </div>
    </SectionWrapper>
  );
}
