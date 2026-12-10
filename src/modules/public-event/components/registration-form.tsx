"use client";

import { Check, CircleAlert } from "lucide-react";
import { startTransition, useActionState, type FormEvent } from "react";

import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";
import type { FormFieldConfig } from "@/lib/validations/form-builder";
import { DynamicFormFields } from "@/modules/form-builder/components/dynamic-form-fields";
import { registerParticipantAction } from "@/modules/registration/actions";
import { INITIAL_FORM_STATE } from "@/types/form";

export interface TicketOption {
  id: string;
  name: string;
  remaining: number;
  isAvailable: boolean;
}

interface RegistrationFormProps {
  eventSlug: string;
  tickets: TicketOption[];
  fields: FormFieldConfig[];
}

const LOW_SEATS_THRESHOLD = 10;

export function RegistrationForm({ eventSlug, tickets, fields }: RegistrationFormProps) {
  const [state, formAction, isPending] = useActionState(registerParticipantAction.bind(null, eventSlug), INITIAL_FORM_STATE);

  const fieldErrors = state.fieldErrors ?? {};
  const answerErrors = Object.fromEntries(Object.entries(fieldErrors).map(([id, messages]) => [id, messages?.[0] ?? ""]));

  // Submitting through a transition (not the form's action prop) keeps what the visitor typed if the server rejects it.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8" aria-label="Registration form">
      {state.message && (
        <p role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {state.message}
        </p>
      )}

      <fieldset className="space-y-3">
        <legend className="mb-3 text-base font-semibold">1. Choose your ticket</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {tickets.map((ticket) => (
            <label
              key={ticket.id}
              className={cn(
                "relative flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 border-[var(--border)] bg-[var(--page-bg)] p-4 transition-all",
                "has-[:checked]:border-[var(--brand)] has-[:checked]:shadow-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--brand)]",
                ticket.isAvailable ? "hover:border-[var(--brand)]" : "cursor-not-allowed opacity-50",
              )}
            >
              <input type="radio" name="ticketCategoryId" value={ticket.id} disabled={!ticket.isAvailable} required className="peer sr-only" />
              <span>
                <span className="block font-semibold">{ticket.name}</span>
                <span className={cn("block text-xs", !ticket.isAvailable ? "text-red-500" : ticket.remaining <= LOW_SEATS_THRESHOLD ? "font-medium text-amber-500" : "text-[var(--muted)]")}>
                  {ticket.isAvailable ? `${ticket.remaining} ${ticket.remaining === 1 ? "seat" : "seats"} left` : "Sold out"}
                </span>
              </span>
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-[var(--border)] text-transparent transition-colors peer-checked:border-[var(--brand)] peer-checked:bg-[var(--brand)] peer-checked:text-[var(--on-brand)]" aria-hidden="true">
                <Check className="size-3.5" />
              </span>
            </label>
          ))}
        </div>
        {fieldErrors.ticketCategoryId && (
          <p role="alert" className="text-xs font-medium text-red-500">
            {fieldErrors.ticketCategoryId[0]}
          </p>
        )}
      </fieldset>

      <div>
        <h3 className="mb-3 text-base font-semibold">2. Your details</h3>
        <div className="rounded-2xl bg-white p-5 text-slate-900 shadow-sm ring-1 ring-black/5 sm:p-6">
          <DynamicFormFields fields={fields} errors={answerErrors} idPrefix="register" />
        </div>
      </div>

      {/* Honeypot: hidden from people and assistive tech, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-4 text-base font-bold text-[var(--on-brand)] shadow-lg shadow-black/10 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending && <Spinner className="size-5" />}
        {isPending ? "Registering..." : "Complete registration"}
      </button>
      <p className="text-center text-xs text-[var(--muted)]">By registering you agree to share these details with the event organizers.</p>
    </form>
  );
}
