import type { SectionOfType } from "@/lib/validations/landing-page";
import { SectionWrapper } from "./section-wrapper";

export function ScheduleSection({ section }: { section: SectionOfType<"SCHEDULE"> }) {
  return (
    <SectionWrapper title={section.title}>
      <ol className="relative space-y-6 border-l-2 border-[var(--border)] pl-6 sm:pl-8">
        {section.content.items.map((item, index) => (
          <li key={index} className="relative">
            <span className="absolute -left-[33px] top-1.5 size-4 rounded-full border-4 border-[var(--page-bg)] bg-[var(--brand)] sm:-left-[41px]" aria-hidden="true" />
            <p className="text-sm font-semibold text-[var(--brand)]">{item.time}</p>
            <div className="mt-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="font-semibold">{item.title}</p>
              {item.description && <p className="mt-1 text-sm text-[var(--muted)]">{item.description}</p>}
            </div>
          </li>
        ))}
      </ol>
    </SectionWrapper>
  );
}
