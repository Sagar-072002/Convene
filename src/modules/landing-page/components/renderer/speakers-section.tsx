import type { SectionOfType } from "@/lib/validations/landing-page";
import { SafeImage } from "./safe-image";
import { SectionWrapper } from "./section-wrapper";

export function SpeakersSection({ section }: { section: SectionOfType<"SPEAKERS"> }) {
  return (
    <SectionWrapper title={section.title}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {section.content.items.map((speaker, index) => (
          <article key={index} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            {speaker.imageUrl ? (
              <SafeImage src={speaker.imageUrl} alt={speaker.name} size={96} className="mx-auto size-24 rounded-full object-cover ring-4 ring-[var(--page-bg)]" />
            ) : (
              <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-[var(--brand)] text-3xl font-bold text-[var(--on-brand)] ring-4 ring-[var(--page-bg)]">{speaker.name.charAt(0).toUpperCase()}</div>
            )}
            <h3 className="mt-4 text-lg font-semibold">{speaker.name}</h3>
            {speaker.role && <p className="text-sm font-medium text-[var(--brand)]">{speaker.role}</p>}
            {speaker.bio && <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{speaker.bio}</p>}
          </article>
        ))}
      </div>
    </SectionWrapper>
  );
}
