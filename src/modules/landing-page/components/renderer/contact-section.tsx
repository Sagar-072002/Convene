import { Mail, Phone } from "lucide-react";

import type { SectionOfType } from "@/lib/validations/landing-page";
import { SectionWrapper } from "./section-wrapper";

export function ContactSection({ section }: { section: SectionOfType<"CONTACT"> }) {
  const { email, phone, note } = section.content;
  return (
    <SectionWrapper title={section.title}>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        {note && <p className="mb-4 whitespace-pre-line text-[var(--muted)]">{note}</p>}
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {email && (
            <a href={`mailto:${email}`} className="inline-flex items-center gap-2.5 font-medium hover:text-[var(--brand)]">
              <span className="flex size-9 items-center justify-center rounded-lg bg-[var(--brand)] text-[var(--on-brand)]" aria-hidden="true">
                <Mail className="size-4" />
              </span>
              {email}
            </a>
          )}
          {phone && (
            <span className="inline-flex items-center gap-2.5 font-medium">
              <span className="flex size-9 items-center justify-center rounded-lg bg-[var(--brand)] text-[var(--on-brand)]" aria-hidden="true">
                <Phone className="size-4" />
              </span>
              {phone}
            </span>
          )}
        </div>
      </div>
    </SectionWrapper>
  );
}
