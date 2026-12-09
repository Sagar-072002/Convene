import type { InputHTMLAttributes } from "react";

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  errors?: string[];
}

export function FormField({ name, label, errors, className = "", ...inputProps }: FormFieldProps) {
  const errorId = `${name}-error`;
  const hasError = Boolean(errors?.length);

  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        className={`block w-full rounded-lg border px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:ring-2 focus:ring-indigo-500 ${
          hasError ? "border-red-400" : "border-slate-300"
        } ${className}`}
        {...inputProps}
      />
      {hasError && (
        <p id={errorId} role="alert" className="text-xs text-red-600">
          {errors?.[0]}
        </p>
      )}
    </div>
  );
}
