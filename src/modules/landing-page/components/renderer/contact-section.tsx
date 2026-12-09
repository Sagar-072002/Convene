import type { SectionOfType } from "@/lib/validations/landing-page";
import { SectionWrapper } from "./section-wrapper";

export function ContactSection({ section }: { section: SectionOfType<"CONTACT"> }) {
  const { email, phone, note } = section.content;
  return (
    <SectionWrapper title={section.title}>
      <div className="space-y-1 text-[var(--muted)]">
        {note && <p className="whitespace-pre-line">{note}</p>}
        {email && (
          <p>
            Email: <a href={`mailto:${email}`} className="font-medium text-[var(--brand)] underline">{email}</a>
          </p>
        )}
        {phone && <p>Phone: {phone}</p>}
      </div>
    </SectionWrapper>
  );
}
