import { CircleCheck } from "lucide-react";

import type { SectionOfType } from "@/lib/validations/landing-page";
import { SectionWrapper } from "./section-wrapper";

export function AboutSection({ section }: { section: SectionOfType<"ABOUT"> }) {
  const { body, highlights } = section.content;
  return (
    <SectionWrapper title={section.title}>
      {body && <p className="max-w-3xl whitespace-pre-line text-base leading-relaxed text-[var(--muted)]">{body}</p>}
      {highlights.length > 0 && (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {highlights.filter(Boolean).map((highlight, index) => (
            <li key={index} className="flex items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 text-sm font-medium">
              <CircleCheck className="mt-0.5 size-5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
              {highlight}
            </li>
          ))}
        </ul>
      )}
    </SectionWrapper>
  );
}
