"use client";

import { useState } from "react";

import { Globe, MapPin } from "lucide-react";

import { FormField } from "@/components/ui/form-field";
import { cn } from "@/lib/cn";
import type { FieldErrors } from "@/types/form";
import type { EventFormValues } from "../types";

type Mode = "OFFLINE" | "ONLINE";

const MODE_OPTIONS = [
  { value: "OFFLINE" as Mode, label: "In person", description: "A physical venue", icon: MapPin },
  { value: "ONLINE" as Mode, label: "Online", description: "A link or platform", icon: Globe },
];

interface ScheduleStepProps {
  errors?: FieldErrors;
  defaults?: EventFormValues;
}

export function ScheduleStep({ errors, defaults }: ScheduleStepProps) {
  const [mode, setMode] = useState<Mode>(defaults?.mode ?? "OFFLINE");
  // Local calendar day, so people can always pick "today". Differs between server and client render.
  // When editing, no minimum is enforced so an event that already happened can keep its date.
  const minDate = defaults ? undefined : new Date().toLocaleDateString("en-CA");

  return (
    <div className="space-y-4">
      <FormField name="date" label="Date" type="date" required min={minDate} defaultValue={defaults?.date} suppressHydrationWarning errors={errors?.date} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="startTime" label="Start time" type="time" required defaultValue={defaults?.startTime} errors={errors?.startTime} />
        <FormField name="endTime" label="End time" type="time" required defaultValue={defaults?.endTime} errors={errors?.endTime} />
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium text-slate-700">Event type</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {MODE_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors focus-within:ring-2 focus-within:ring-indigo-500/40",
                mode === option.value ? "border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500/20" : "border-slate-200 hover:border-slate-300",
              )}
            >
              <input type="radio" name="mode" value={option.value} checked={mode === option.value} onChange={() => setMode(option.value)} className="sr-only" />
              <span className={cn("flex size-9 items-center justify-center rounded-lg", mode === option.value ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500")} aria-hidden="true">
                <option.icon className="size-4" />
              </span>
              <span>
                <span className="block text-sm font-medium text-slate-900">{option.label}</span>
                <span className="block text-xs text-slate-500">{option.description}</span>
              </span>
            </label>
          ))}
        </div>
        {errors?.mode && <p className="text-xs font-medium text-red-600">{errors.mode[0]}</p>}
      </fieldset>

      <FormField
        name="venue"
        label={mode === "ONLINE" ? "Meeting link or platform (optional)" : "Venue / location"}
        required={mode === "OFFLINE"}
        maxLength={300}
        defaultValue={defaults?.venue}
        errors={errors?.venue}
      />
    </div>
  );
}
