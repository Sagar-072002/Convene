"use client";

import { Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

interface SaveBarProps {
  isDirty: boolean;
  isSaving: boolean;
  onSave: () => void;
  saveLabel?: string;
}

/**
 * Floating bar that appears while there are unsaved changes, so the save action is always in reach
 * no matter how far down a long editor the user has scrolled.
 */
export function SaveBar({ isDirty, isSaving, onSave, saveLabel = "Save changes" }: SaveBarProps) {
  return (
    <div
      aria-hidden={!isDirty}
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 transition-all duration-200 lg:pl-64",
        isDirty ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
      )}
    >
      <div className={cn("flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/95 py-2.5 pl-5 pr-2.5 shadow-xl backdrop-blur", isDirty && "pointer-events-auto")}>
        <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <span className="size-2 rounded-full bg-amber-500" aria-hidden="true" />
          Unsaved changes
        </span>
        <Button type="button" onClick={onSave} isLoading={isSaving} tabIndex={isDirty ? 0 : -1} leftIcon={<Save className="size-4" />}>
          {saveLabel}
        </Button>
      </div>
    </div>
  );
}
