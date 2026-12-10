import { cn } from "@/lib/cn";
import { INPUT_BASE } from "@/components/ui/input-styles";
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

const HTML_INPUT_TYPES = { SHORT_TEXT: "text", EMAIL: "email", PHONE: "tel", NUMBER: "number", DATE: "date" } as const;

function FieldControl({ field, inputId, hasError, disabled }: { field: FormFieldConfig; inputId: string; hasError: boolean; disabled: boolean }) {
  const name = fieldInputName(field.id);
  const classes = cn(INPUT_BASE, "disabled:cursor-not-allowed", hasError ? "border-red-400" : "border-slate-300");
  const { minLength, maxLength, min, max } = field.validation;

  switch (field.type) {
    case "LONG_TEXT":
      return <textarea id={inputId} name={name} rows={4} minLength={minLength} maxLength={maxLength} disabled={disabled} aria-invalid={hasError} className={cn(classes, "py-2")} />;
    case "DROPDOWN":
      return (
        <select id={inputId} name={name} defaultValue="" disabled={disabled} aria-invalid={hasError} className={cn(classes, "h-10")}>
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
        <div className="grid gap-2 sm:grid-cols-2" role={field.type === "RADIO" ? "radiogroup" : "group"} aria-labelledby={`${inputId}-label`}>
          {field.options.map((option) => (
            <label key={option} className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 transition-colors has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50/60 hover:border-slate-300">
              <input type={inputType} name={name} value={option} disabled={disabled} className="size-4 accent-indigo-600" />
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
          className={cn(classes, "h-10")}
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
            <label id={`${inputId}-label`} htmlFor={inputId} className="block text-sm font-medium text-slate-800">
              {field.label}
              {field.required && (
                <span className="ml-0.5 text-red-500" aria-hidden="true">
                  *
                </span>
              )}
            </label>
            <FieldControl field={field} inputId={inputId} hasError={Boolean(error)} disabled={disabled} />
            {error && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {error}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
