import type { SectionOfType } from "@/lib/validations/landing-page";
import { SectionWrapper } from "./section-wrapper";

export function ScheduleSection({ section }: { section: SectionOfType<"SCHEDULE"> }) {
  return (
    <SectionWrapper title={section.title}>
      <ol className="space-y-3">
        {section.content.items.map((item, index) => (
          <li key={index} className="flex gap-4 rounded-lg bg-[var(--surface)] p-4">
            <span className="w-24 shrink-0 text-sm font-semibold text-[var(--brand)]">{item.time}</span>
            <div>
              <p className="font-medium">{item.title}</p>
              {item.description && <p className="mt-1 text-sm text-[var(--muted)]">{item.description}</p>}
            </div>
          </li>
        ))}
      </ol>
    </SectionWrapper>
  );
}
