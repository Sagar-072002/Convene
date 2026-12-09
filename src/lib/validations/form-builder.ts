import { z } from "zod";

export const FIELD_TYPES = ["SHORT_TEXT", "LONG_TEXT", "EMAIL", "PHONE", "NUMBER", "DROPDOWN", "RADIO", "CHECKBOX", "DATE"] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

export const CHOICE_TYPES: readonly FieldType[] = ["DROPDOWN", "RADIO", "CHECKBOX"];
export const TEXT_TYPES: readonly FieldType[] = ["SHORT_TEXT", "LONG_TEXT"];

/** Built-in fields every registration depends on; they cannot be removed or made optional. */
export const REQUIRED_PRESET_KEYS = ["fullName", "email"] as const;

export const MAX_FORM_FIELDS = 30;
const MAX_OPTIONS = 20;

const optionalCount = z.number().int().min(0).max(100000).optional();
const optionalNumber = z.number().finite().optional();

export const fieldValidationSchema = z
  .object({
    minLength: optionalCount,
    maxLength: optionalCount,
    min: optionalNumber,
    max: optionalNumber,
  })
  .refine((v) => v.minLength === undefined || v.maxLength === undefined || v.minLength <= v.maxLength, {
    path: ["maxLength"],
    message: "Maximum length must be at least the minimum length",
  })
  .refine((v) => v.min === undefined || v.max === undefined || v.min <= v.max, {
    path: ["max"],
    message: "Maximum value must be at least the minimum value",
  });

export const formFieldSchema = z
  .object({
    id: z.string().min(8).max(64),
    presetKey: z.string().max(40).nullable(),
    label: z.string().trim().min(1, "Every field needs a label").max(100),
    type: z.enum(FIELD_TYPES),
    required: z.boolean(),
    options: z.array(z.string().trim().min(1, "Options cannot be empty").max(100)).max(MAX_OPTIONS),
    validation: fieldValidationSchema,
  })
  .superRefine((field, context) => {
    if (!CHOICE_TYPES.includes(field.type)) return;
    if (field.options.length < 2) {
      context.addIssue({ code: "custom", path: ["options"], message: `"${field.label}" needs at least 2 options` });
    }
    if (new Set(field.options).size !== field.options.length) {
      context.addIssue({ code: "custom", path: ["options"], message: `"${field.label}" has duplicate options` });
    }
  });

export const formBuilderSchema = z
  .array(formFieldSchema)
  .max(MAX_FORM_FIELDS, `A form can have at most ${MAX_FORM_FIELDS} fields`)
  .superRefine((fields, context) => {
    if (new Set(fields.map((field) => field.id)).size !== fields.length) {
      context.addIssue({ code: "custom", message: "Duplicate field ids" });
    }
    for (const key of REQUIRED_PRESET_KEYS) {
      const matching = fields.filter((field) => field.presetKey === key);
      if (matching.length !== 1 || !matching[0].required) {
        context.addIssue({ code: "custom", message: `The form must keep exactly one required "${key}" field` });
      }
    }
  });

export type FormFieldConfig = z.infer<typeof formFieldSchema>;
export type FieldValidation = z.infer<typeof fieldValidationSchema>;
