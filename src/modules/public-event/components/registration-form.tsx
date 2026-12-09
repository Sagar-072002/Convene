"use client";

import { startTransition, useActionState, type FormEvent } from "react";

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
    <form onSubmit={handleSubmit} className="mt-6 space-y-5 text-slate-900" aria-label="Registration form">
      {state.message && (
        <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      )}

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-medium text-[var(--text)]">Ticket category</legend>
        {tickets.map((ticket) => (
          <label key={ticket.id} className={`flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm ${ticket.isAvailable ? "" : "opacity-50"}`}>
            <input type="radio" name="ticketCategoryId" value={ticket.id} disabled={!ticket.isAvailable} required />
            {ticket.name}
            <span className="ml-auto text-xs text-slate-500">{ticket.isAvailable ? `${ticket.remaining} left` : "Sold out"}</span>
          </label>
        ))}
        {fieldErrors.ticketCategoryId && (
          <p role="alert" className="text-xs text-red-500">
            {fieldErrors.ticketCategoryId[0]}
          </p>
        )}
      </fieldset>

      <div className="rounded-xl bg-white p-4 text-slate-900">
        <DynamicFormFields fields={fields} errors={answerErrors} idPrefix="register" />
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
        className="w-full rounded-lg bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-[var(--on-brand)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Registering..." : "Register"}
      </button>
    </form>
  );
}
