"use client";

import { useState } from "react";

import { FormField } from "@/components/ui/form-field";
import type { FieldErrors } from "@/types/form";

type Mode = "OFFLINE" | "ONLINE";

const MODE_OPTIONS: { value: Mode; label: string }[] = [
  { value: "OFFLINE", label: "Offline (in person)" },
  { value: "ONLINE", label: "Online" },
];

export function ScheduleStep({ errors }: { errors?: FieldErrors }) {
  const [mode, setMode] = useState<Mode>("OFFLINE");
  // Local calendar day, so people can always pick "today". Differs between server and client render.
  const today = new Date().toLocaleDateString("en-CA");

  return (
    <div className="space-y-4">
      <FormField name="date" label="Date" type="date" required min={today} suppressHydrationWarning errors={errors?.date} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="startTime" label="Start time" type="time" required errors={errors?.startTime} />
        <FormField name="endTime" label="End time" type="time" required errors={errors?.endTime} />
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium text-slate-700">Event type</legend>
        <div className="flex flex-wrap gap-4">
          {MODE_OPTIONS.map((option) => (
            <label key={option.value} className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="radio"
                name="mode"
                value={option.value}
                checked={mode === option.value}
                onChange={() => setMode(option.value)}
              />
              {option.label}
            </label>
          ))}
        </div>
        {errors?.mode && <p className="text-xs text-red-600">{errors.mode[0]}</p>}
      </fieldset>

      <FormField
        name="venue"
        label={mode === "ONLINE" ? "Meeting link or platform (optional)" : "Venue / location"}
        required={mode === "OFFLINE"}
        maxLength={300}
        errors={errors?.venue}
      />
    </div>
  );
}
