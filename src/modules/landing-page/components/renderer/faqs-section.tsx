import { ChevronDown } from "lucide-react";

import type { SectionOfType } from "@/lib/validations/landing-page";
import { SectionWrapper } from "./section-wrapper";

export function FaqsSection({ section }: { section: SectionOfType<"FAQS"> }) {
  return (
    <SectionWrapper title={section.title}>
      <div className="space-y-3">
        {section.content.items.map((item, index) => (
          <details key={index} className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 open:shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDown className="size-5 shrink-0 text-[var(--muted)] transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--muted)]">{item.answer}</p>
          </details>
        ))}
      </div>
    </SectionWrapper>
  );
}
