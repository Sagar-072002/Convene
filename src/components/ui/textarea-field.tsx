import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/cn";
import { INPUT_BASE } from "./input-styles";

interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  name: string;
  label: string;
  errors?: string[];
  hint?: string;
}

export function TextareaField({ name, label, errors, hint, className, ...textareaProps }: TextareaFieldProps) {
  const hasError = Boolean(errors?.length);

  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <textarea id={name} name={name} aria-invalid={hasError} className={cn(INPUT_BASE, "py-2", hasError ? "border-red-400" : "border-slate-300", className)} {...textareaProps} />
      {hint && !hasError && <p className="text-xs text-slate-500">{hint}</p>}
      {hasError && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {errors?.[0]}
        </p>
      )}
    </div>
  );
}
