import "server-only";

import type { FormField } from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { fieldValidationSchema, type FormFieldConfig } from "@/lib/validations/form-builder";
import { createDefaultFormFields } from "./presets";

const optionsSchema = z.array(z.string());

function toFieldConfig(row: FormField): FormFieldConfig {
  const options = optionsSchema.safeParse(row.options);
  const validation = fieldValidationSchema.safeParse(row.validation ?? {});
  return {
    id: row.id,
    presetKey: row.presetKey,
    label: row.label,
    type: row.type,
    required: row.required,
    options: options.success ? options.data : [],
    validation: validation.success ? validation.data : {},
  };
}

/** The event's form fields in display order. Does not create anything. */
export async function getFormFields(eventId: string): Promise<FormFieldConfig[]> {
  const rows = await prisma.formField.findMany({ where: { eventId }, orderBy: { position: "asc" } });
  return rows.map(toFieldConfig);
}

/** Returns the form fields, creating the default form (name, email, phone) the first time. */
export async function getOrCreateFormFields(eventId: string): Promise<FormFieldConfig[]> {
  const existing = await getFormFields(eventId);
  if (existing.length > 0) return existing;

  const defaults = createDefaultFormFields();
  await prisma.formField.createMany({
    data: defaults.map((field, position) => ({ ...field, eventId, position, options: field.options, validation: field.validation })),
    skipDuplicates: true,
  });
  return getFormFields(eventId);
}
