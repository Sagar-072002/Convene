"use client";

import { useId, type ChangeEvent } from "react";

import { cn } from "@/lib/cn";
import { INPUT_BASE } from "./input-styles";

interface BaseFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  placeholder?: string;
}

export function TextInput({ label, value, onChange, maxLength, placeholder }: BaseFieldProps) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-medium text-stone-600">
        {label}
      </label>
      <input
        id={id}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
        className={cn(INPUT_BASE, "h-9 border-stone-300")}
      />
    </div>
  );
}

export function TextArea({ label, value, onChange, maxLength, placeholder, rows = 4 }: BaseFieldProps & { rows?: number }) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-medium text-stone-600">
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value)}
        className={cn(INPUT_BASE, "py-2 border-stone-300")}
      />
    </div>
  );
}
