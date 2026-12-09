import type { FieldType, FormFieldConfig } from "@/lib/validations/form-builder";

interface FieldPreset {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
}

/** Common fields an organizer can add with one click. */
export const FIELD_PRESETS: FieldPreset[] = [
  { key: "fullName", label: "Full name", type: "SHORT_TEXT" },
  { key: "email", label: "Email", type: "EMAIL" },
  { key: "phone", label: "Phone", type: "PHONE" },
  { key: "college", label: "College / University", type: "SHORT_TEXT" },
  { key: "course", label: "Course / Branch", type: "SHORT_TEXT" },
  { key: "yearOfStudy", label: "Year of study", type: "DROPDOWN", options: ["1st year", "2nd year", "3rd year", "4th year", "Other"] },
  { key: "company", label: "Company", type: "SHORT_TEXT" },
  { key: "designation", label: "Designation", type: "SHORT_TEXT" },
  { key: "age", label: "Age", type: "NUMBER" },
  { key: "gender", label: "Gender", type: "RADIO", options: ["Female", "Male", "Other", "Prefer not to say"] },
  { key: "address", label: "Address", type: "LONG_TEXT" },
];

/** Fields a brand-new form starts with. */
const DEFAULT_PRESET_KEYS = ["fullName", "email", "phone"];

const REQUIRED_BY_DEFAULT = new Set(["fullName", "email"]);

export function createFieldFromPreset(preset: FieldPreset): FormFieldConfig {
  return {
    id: crypto.randomUUID(),
    presetKey: preset.key,
    label: preset.label,
    type: preset.type,
    required: REQUIRED_BY_DEFAULT.has(preset.key),
    options: preset.options ?? [],
    validation: {},
  };
}

export function createCustomField(): FormFieldConfig {
  return { id: crypto.randomUUID(), presetKey: null, label: "New question", type: "SHORT_TEXT", required: false, options: [], validation: {} };
}

export function createDefaultFormFields(): FormFieldConfig[] {
  return DEFAULT_PRESET_KEYS.map((key) => {
    const preset = FIELD_PRESETS.find((candidate) => candidate.key === key);
    if (!preset) throw new Error(`Unknown preset ${key}`);
    return createFieldFromPreset(preset);
  });
}
