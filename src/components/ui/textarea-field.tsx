import type { TextareaHTMLAttributes } from "react";

interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  name: string;
  label: string;
  errors?: string[];
}

export function TextareaField({ name, label, errors, className = "", ...textareaProps }: TextareaFieldProps) {
  const hasError = Boolean(errors?.length);

  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        aria-invalid={hasError}
        className={`block w-full rounded-lg border px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
          hasError ? "border-red-400" : "border-slate-300"
        } ${className}`}
        {...textareaProps}
      />
      {hasError && (
        <p role="alert" className="text-xs text-red-600">
          {errors?.[0]}
        </p>
      )}
    </div>
  );
}
