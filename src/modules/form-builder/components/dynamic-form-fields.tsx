import { fieldInputName } from "@/lib/validations/registration-answers";
import type { FormFieldConfig } from "@/lib/validations/form-builder";

interface DynamicFormFieldsProps {
  fields: FormFieldConfig[];
  /** Validation messages keyed by field id. */
  errors?: Record<string, string>;
  disabled?: boolean;
  /** Keeps element ids unique when the form is rendered twice on one page. */
  idPrefix?: string;
}

const INPUT_CLASSES =
  "block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100";

const HTML_INPUT_TYPES = { SHORT_TEXT: "text", EMAIL: "email", PHONE: "tel", NUMBER: "number", DATE: "date" } as const;

function FieldControl({ field, inputId, hasError, disabled }: { field: FormFieldConfig; inputId: string; hasError: boolean; disabled: boolean }) {
  const name = fieldInputName(field.id);
  const borderClass = hasError ? "border-red-400" : "border-slate-300";
  const { minLength, maxLength, min, max } = field.validation;

  switch (field.type) {
    case "LONG_TEXT":
      return <textarea id={inputId} name={name} rows={4} minLength={minLength} maxLength={maxLength} disabled={disabled} aria-invalid={hasError} className={`${INPUT_CLASSES} ${borderClass}`} />;
    case "DROPDOWN":
      return (
        <select id={inputId} name={name} defaultValue="" disabled={disabled} aria-invalid={hasError} className={`${INPUT_CLASSES} ${borderClass}`}>
          <option value="">Select...</option>
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    case "RADIO":
    case "CHECKBOX": {
      const inputType = field.type === "RADIO" ? "radio" : "checkbox";
      return (
        <div className="space-y-1.5" role={field.type === "RADIO" ? "radiogroup" : "group"} aria-labelledby={`${inputId}-label`}>
          {field.options.map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm">
              <input type={inputType} name={name} value={option} disabled={disabled} />
              {option}
            </label>
          ))}
        </div>
      );
    }
    default:
      return (
        <input
          id={inputId}
          name={name}
          type={HTML_INPUT_TYPES[field.type]}
          minLength={field.type === "SHORT_TEXT" ? minLength : undefined}
          maxLength={field.type === "SHORT_TEXT" ? maxLength : undefined}
          min={field.type === "NUMBER" ? min : undefined}
          max={field.type === "NUMBER" ? max : undefined}
          step={field.type === "NUMBER" ? "any" : undefined}
          disabled={disabled}
          aria-invalid={hasError}
          className={`${INPUT_CLASSES} ${borderClass}`}
        />
      );
  }
}

/** Renders the organizer's custom form. Used by the builder preview and the public registration page. */
export function DynamicFormFields({ fields, errors, disabled = false, idPrefix = "field" }: DynamicFormFieldsProps) {
  return (
    <div className="space-y-4">
      {fields.map((field) => {
        const inputId = `${idPrefix}-${field.id}`;
        const error = errors?.[field.id];
        return (
          <div key={field.id} className="space-y-1.5">
            <label id={`${inputId}-label`} htmlFor={inputId} className="block text-sm font-medium">
              {field.label}
              {field.required && <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>}
            </label>
            <FieldControl field={field} inputId={inputId} hasError={Boolean(error)} disabled={disabled} />
            {error && (
              <p role="alert" className="text-xs text-red-500">
                {error}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
