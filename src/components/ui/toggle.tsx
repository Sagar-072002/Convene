"use client";

import { cn } from "@/lib/cn";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  /** Short text shown next to the switch. */
  description?: string;
}

/** Accessible on/off switch. */
export function Toggle({ checked, onChange, label, disabled = false, description }: ToggleProps) {
  return (
    <label className={cn("inline-flex items-center gap-2.5", disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer")}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", checked ? "bg-indigo-600" : "bg-slate-300")}
      >
        <span className={cn("absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform", checked && "translate-x-4")} />
      </button>
      <span className="text-sm text-slate-700">{description ?? label}</span>
    </label>
  );
}
