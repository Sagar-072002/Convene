import { z } from "zod";

import { DATE_PATTERN, PHONE_ERROR_MESSAGE, PHONE_PATTERN, normalizePhone } from "./common";
import type { FormFieldConfig } from "./form-builder";

export type RawAnswer = string | string[] | undefined;
export type Answers = Record<string, string | number | string[]>;
export type AnswerErrors = Record<string, string>;

export type AnswersResult = { ok: true; answers: Answers } | { ok: false; errors: AnswerErrors };

/** Name of the HTML input that holds the answer for a field. */
export function fieldInputName(fieldId: string): string {
  return `field_${fieldId}`;
}

/** Collects the raw submitted value of every configured field from a form submission. */
export function readRawAnswers(fields: FormFieldConfig[], formData: FormData): Record<string, RawAnswer> {
  const raw: Record<string, RawAnswer> = {};
  for (const field of fields) {
    const name = fieldInputName(field.id);
    if (field.type === "CHECKBOX") {
      raw[field.id] = formData.getAll(name).filter((value): value is string => typeof value === "string");
    } else {
      const value = formData.get(name);
      raw[field.id] = typeof value === "string" ? value : undefined;
    }
  }
  return raw;
}

function isEmpty(value: RawAnswer): boolean {
  if (value === undefined) return true;
  if (Array.isArray(value)) return value.length === 0;
  return value.trim() === "";
}

function textSchema(field: FormFieldConfig, defaultMax: number) {
  const { minLength, maxLength } = field.validation;
  let schema = z.string().trim().max(maxLength ?? defaultMax, `Use at most ${maxLength ?? defaultMax} characters`);
  if (minLength) schema = schema.min(minLength, `Use at least ${minLength} characters`);
  return schema;
}

function numberSchema(field: FormFieldConfig) {
  const { min, max } = field.validation;
  let numeric = z.number("Enter a number");
  if (min !== undefined) numeric = numeric.min(min, `Must be at least ${min}`);
  if (max !== undefined) numeric = numeric.max(max, `Must be at most ${max}`);
  return z
    .string()
    .trim()
    .refine((value) => value !== "" && Number.isFinite(Number(value)), "Enter a number")
    .transform(Number)
    .pipe(numeric);
}

/** Validator for one non-empty answer, chosen from the field's type and rules. */
function valueSchema(field: FormFieldConfig): z.ZodType<string | number | string[]> {
  switch (field.type) {
    case "SHORT_TEXT":
      return textSchema(field, 255);
    case "LONG_TEXT":
      return textSchema(field, 5000);
    case "EMAIL":
      return z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address"));
    case "PHONE":
      return z.string().transform(normalizePhone).pipe(z.string().regex(PHONE_PATTERN, PHONE_ERROR_MESSAGE));
    case "NUMBER":
      return numberSchema(field);
    case "DROPDOWN":
    case "RADIO":
      return z.string().refine((value) => field.options.includes(value), "Choose one of the options");
    case "CHECKBOX":
      return z.array(z.string()).refine((values) => values.every((value) => field.options.includes(value)), "Choose only from the options");
    case "DATE":
      return z
        .string()
        .regex(DATE_PATTERN, "Choose a date")
        .refine((value) => !Number.isNaN(Date.parse(value)), "Choose a valid date");
  }
}

/**
 * Validates submitted answers against the event's form configuration. Runs on the server for
 * every registration; unknown keys in the submission are ignored because only configured fields are read.
 */
export function validateRegistrationAnswers(fields: FormFieldConfig[], raw: Record<string, RawAnswer>): AnswersResult {
  const answers: Answers = {};
  const errors: AnswerErrors = {};

  for (const field of fields) {
    const value = raw[field.id];
    if (isEmpty(value)) {
      if (field.required) errors[field.id] = `${field.label} is required`;
      continue;
    }
    const result = valueSchema(field).safeParse(value);
    if (result.success) answers[field.id] = result.data;
    else errors[field.id] = result.error.issues[0]?.message ?? "Invalid value";
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, answers };
}
