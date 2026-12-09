import type { SelectHTMLAttributes } from "react";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  name: string;
  label: string;
  options: readonly string[];
  placeholder?: string;
  errors?: string[];
}

export function SelectField({ name, label, options, placeholder, errors, className = "", ...selectProps }: SelectFieldProps) {
  const hasError = Boolean(errors?.length);

  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <select
        id={name}
        name={name}
        aria-invalid={hasError}
        className={`block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
          hasError ? "border-red-400" : "border-slate-300"
        } ${className}`}
        {...selectProps}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {hasError && (
        <p role="alert" className="text-xs text-red-600">
          {errors?.[0]}
        </p>
      )}
    </div>
  );
}
