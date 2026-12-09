import type { SectionOfType } from "@/lib/validations/landing-page";
import { SectionWrapper } from "./section-wrapper";

export function FaqsSection({ section }: { section: SectionOfType<"FAQS"> }) {
  return (
    <SectionWrapper title={section.title}>
      <div className="space-y-2">
        {section.content.items.map((item, index) => (
          <details key={index} className="rounded-lg bg-[var(--surface)] p-4">
            <summary className="cursor-pointer font-medium">{item.question}</summary>
            <p className="mt-2 whitespace-pre-line text-sm text-[var(--muted)]">{item.answer}</p>
          </details>
        ))}
      </div>
    </SectionWrapper>
  );
}
