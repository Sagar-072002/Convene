"use server";

import { redirect } from "next/navigation";

import { env } from "@/config/env";
import { sendMail } from "@/lib/email/mailer";
import { readString } from "@/lib/form-data";
import type { FormFieldConfig } from "@/lib/validations/form-builder";
import { readRawAnswers, validateRegistrationAnswers } from "@/lib/validations/registration-answers";
import { getFormFields } from "@/modules/form-builder/queries";
import { getPublicEventBySlug } from "@/modules/public-event/queries";
import { CLOSED_REASON_MESSAGES } from "@/modules/tickets/availability";
import type { FormState } from "@/types/form";
import { buildConfirmationEmail } from "./confirmation-email";
import { createRegistration, type RegistrationFailure } from "./service";

const TICKET_FIELD = "ticketCategoryId";
const HONEYPOT_FIELD = "website";

function failureMessage(failure: RegistrationFailure): FormState {
  switch (failure.reason) {
    case "CLOSED":
      return { message: CLOSED_REASON_MESSAGES[failure.closedReason] };
    case "CATEGORY_SOLD_OUT":
      return { fieldErrors: { [TICKET_FIELD]: ["This ticket category is sold out. Please choose another."] } };
    case "INVALID_CATEGORY":
      return { fieldErrors: { [TICKET_FIELD]: ["Choose a valid ticket category."] } };
    case "DUPLICATE_EMAIL":
      return { message: "This email address is already registered for this event." };
  }
}

function findPresetAnswer(fields: FormFieldConfig[], answers: Record<string, unknown>, presetKey: string): string | null {
  const field = fields.find((candidate) => candidate.presetKey === presetKey);
  const value = field ? answers[field.id] : undefined;
  return typeof value === "string" && value !== "" ? value : null;
}

export async function registerParticipantAction(eventSlug: string, _prevState: FormState, formData: FormData): Promise<FormState> {
  // Hidden field that humans never fill in; bots that auto-complete every input reveal themselves.
  if (readString(formData, HONEYPOT_FIELD) !== "") {
    return { message: "Something went wrong. Please try again." };
  }

  const event = await getPublicEventBySlug(eventSlug);
  if (!event) return { message: "This event is no longer available." };

  const fields = await getFormFields(event.id);
  const answerResult = validateRegistrationAnswers(fields, readRawAnswers(fields, formData));
  const ticketCategoryId = readString(formData, TICKET_FIELD);

  const fieldErrors: Record<string, string[]> = {};
  if (!ticketCategoryId) fieldErrors[TICKET_FIELD] = ["Choose a ticket category."];
  if (!answerResult.ok) {
    for (const [fieldId, message] of Object.entries(answerResult.errors)) fieldErrors[fieldId] = [message];
  }
  if (!answerResult.ok || Object.keys(fieldErrors).length > 0) return { fieldErrors };

  // Name and email are guaranteed by the form builder; they identify the registration.
  const fullName = findPresetAnswer(fields, answerResult.answers, "fullName");
  const email = findPresetAnswer(fields, answerResult.answers, "email");
  if (!fullName || !email) return { message: "This event's registration form is not set up correctly." };

  const outcome = await createRegistration({
    eventId: event.id,
    ticketCategoryId,
    fullName,
    email,
    phone: findPresetAnswer(fields, answerResult.answers, "phone"),
    answers: answerResult.answers,
  });
  if (!outcome.ok) return failureMessage(outcome);

  const confirmationUrl = `${env.NEXT_PUBLIC_APP_URL}/event/${event.slug}/registered/${outcome.registrationCode}`;
  await sendMail(
    buildConfirmationEmail({
      to: email,
      fullName,
      registrationCode: outcome.registrationCode,
      ticketCategoryName: outcome.ticketCategoryName,
      eventName: event.name,
      eventDate: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
      mode: event.mode,
      venue: event.venue,
      confirmationUrl,
    }),
  );

  redirect(`/event/${event.slug}/registered/${outcome.registrationCode}`);
}
