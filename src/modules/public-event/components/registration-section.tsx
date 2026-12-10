import { CalendarClock, Lock, Ticket } from "lucide-react";

import { LocalDateTime } from "@/components/ui/local-date-time";
import { cn } from "@/lib/cn";
import type { FormFieldConfig } from "@/lib/validations/form-builder";
import { CLOSED_REASON_MESSAGES, type Availability } from "@/modules/tickets/availability";
import { RegistrationForm } from "./registration-form";

interface RegistrationSectionProps {
  eventSlug: string;
  availability: Availability;
  fields: FormFieldConfig[];
  registrationEnd: Date | null;
}

const LOW_SEATS_THRESHOLD = 10;

/** The visitor-facing registration card: seats left, ticket picker and the organizer's custom form. */
export function RegistrationSection({ eventSlug, availability, fields, registrationEnd }: RegistrationSectionProps) {
  const { isOpen, closedReason, categories, totalRemaining } = availability;

  return (
    <section id="register" className="scroll-mt-6 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
      <div className="border-b border-[var(--border)] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Reserve your spot</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Free registration. You will get a confirmation and a ticket with a QR code.</p>
          </div>
          <span className={cn("inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold", totalRemaining > 0 ? "bg-[var(--brand)] text-[var(--on-brand)]" : "bg-red-500/15 text-red-500")}>
            <Ticket className="size-4" aria-hidden="true" />
            {totalRemaining > 0 ? `${totalRemaining} ${totalRemaining === 1 ? "seat" : "seats"} left` : "Sold out"}
          </span>
        </div>

        {isOpen && registrationEnd && (
          <p className="mt-4 flex items-center gap-2 text-sm text-[var(--muted)]">
            <CalendarClock className="size-4" aria-hidden="true" />
            Registration closes <LocalDateTime value={registrationEnd.toISOString()} />
          </p>
        )}

        {!isOpen && closedReason && (
          <p role="status" className="mt-4 flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--page-bg)] p-4 text-sm font-medium">
            <Lock className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
            {CLOSED_REASON_MESSAGES[closedReason]}
          </p>
        )}
      </div>

      <div className="p-6 sm:p-8">
        {isOpen ? (
          <RegistrationForm eventSlug={eventSlug} fields={fields} tickets={categories.map(({ id, name, remaining, isAvailable }) => ({ id, name, remaining, isAvailable }))} />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {categories.map((category) => (
              <li key={category.id} className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--page-bg)] px-4 py-3 text-sm">
                <span className="font-medium">{category.name}</span>
                <span className={category.remaining === 0 ? "font-medium text-red-500" : category.remaining <= LOW_SEATS_THRESHOLD ? "font-medium text-amber-500" : "text-[var(--muted)]"}>
                  {category.remaining === 0 ? "Sold out" : `${category.remaining} left`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
