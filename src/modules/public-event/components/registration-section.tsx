import { LocalDateTime } from "@/components/ui/local-date-time";
import type { FormFieldConfig } from "@/lib/validations/form-builder";
import { CLOSED_REASON_MESSAGES, type Availability } from "@/modules/tickets/availability";
import { DynamicFormFields } from "@/modules/form-builder/components/dynamic-form-fields";

interface RegistrationSectionProps {
  availability: Availability;
  fields: FormFieldConfig[];
  registrationEnd: Date | null;
}

const LOW_SEATS_THRESHOLD = 10;

/** The visitor-facing registration card: seats left, ticket picker and the organizer's custom form. */
export function RegistrationSection({ availability, fields, registrationEnd }: RegistrationSectionProps) {
  const { isOpen, closedReason, categories, totalRemaining } = availability;

  return (
    <section id="register" className="rounded-2xl bg-[var(--surface)] p-5 sm:p-8">
      <h2 className="border-l-4 border-[var(--brand)] pl-3 text-2xl font-bold">Register</h2>

      {!isOpen && closedReason && (
        <p role="status" className="mt-4 rounded-lg border border-current p-4 text-sm opacity-90">
          {CLOSED_REASON_MESSAGES[closedReason]}
        </p>
      )}

      <div className="mt-4 space-y-2">
        <p className="text-sm text-[var(--muted)]">
          {totalRemaining > 0 ? `${totalRemaining} ${totalRemaining === 1 ? "seat" : "seats"} remaining` : "No seats remaining"}
          {isOpen && registrationEnd && (
            <>
              {" · "}Registration closes <LocalDateTime value={registrationEnd.toISOString()} />
            </>
          )}
        </p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {categories.map((category) => (
            <li key={category.id} className="flex items-center justify-between rounded-lg bg-[var(--page-bg)] px-3 py-2 text-sm">
              <span className="font-medium">{category.name}</span>
              <span className={category.remaining === 0 ? "text-red-500" : category.remaining <= LOW_SEATS_THRESHOLD ? "text-amber-500" : "text-[var(--muted)]"}>
                {category.remaining === 0 ? "Sold out" : `${category.remaining} left`}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {isOpen && (
        <form className="mt-6 space-y-5 text-slate-900" aria-label="Registration form">
          <fieldset className="space-y-2">
            <legend className="mb-1 text-sm font-medium text-[var(--text)]">Ticket category</legend>
            {categories.map((category) => (
              <label key={category.id} className={`flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm ${category.isAvailable ? "" : "opacity-50"}`}>
                <input type="radio" name="ticketCategoryId" value={category.id} disabled={!category.isAvailable} required />
                {category.name}
                <span className="ml-auto text-xs text-slate-500">{category.isAvailable ? `${category.remaining} left` : "Sold out"}</span>
              </label>
            ))}
          </fieldset>

          <div className="rounded-xl bg-white p-4 text-slate-900">
            <DynamicFormFields fields={fields} idPrefix="register" />
          </div>

          <button
            type="submit"
            disabled
            className="w-full rounded-lg bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-[var(--on-brand)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Register
          </button>
          <p className="text-center text-xs text-[var(--muted)]">Online submission is being enabled.</p>
        </form>
      )}
    </section>
  );
}
