import type { SectionOfType } from "@/lib/validations/landing-page";
import { SectionWrapper } from "./section-wrapper";

export function AboutSection({ section }: { section: SectionOfType<"ABOUT"> }) {
  const { body, highlights } = section.content;
  return (
    <SectionWrapper title={section.title}>
      {body && <p className="whitespace-pre-line leading-relaxed text-[var(--muted)]">{body}</p>}
      {highlights.length > 0 && (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {highlights.filter(Boolean).map((highlight, index) => (
            <li key={index} className="flex gap-2 rounded-lg bg-[var(--surface)] p-3 text-sm">
              <span className="font-bold text-[var(--brand)]">✓</span>
              {highlight}
            </li>
          ))}
        </ul>
      )}
    </SectionWrapper>
  );
}
