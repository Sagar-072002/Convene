import type { SectionOfType } from "@/lib/validations/landing-page";
import { SafeImage } from "./safe-image";
import { SectionWrapper } from "./section-wrapper";

export function SpeakersSection({ section }: { section: SectionOfType<"SPEAKERS"> }) {
  return (
    <SectionWrapper title={section.title}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {section.content.items.map((speaker, index) => (
          <article key={index} className="rounded-xl bg-[var(--surface)] p-4 text-center">
            {speaker.imageUrl ? (
              <SafeImage src={speaker.imageUrl} alt={speaker.name} size={96} className="mx-auto h-24 w-24 rounded-full object-cover" />
            ) : (
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[var(--brand)] text-2xl font-bold text-[var(--on-brand)]">
                {speaker.name.charAt(0).toUpperCase()}
              </div>
            )}
            <h3 className="mt-3 font-semibold">{speaker.name}</h3>
            {speaker.role && <p className="text-sm text-[var(--brand)]">{speaker.role}</p>}
            {speaker.bio && <p className="mt-2 text-sm text-[var(--muted)]">{speaker.bio}</p>}
          </article>
        ))}
      </div>
    </SectionWrapper>
  );
}
