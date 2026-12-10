import { Check } from "lucide-react";

import { cn } from "@/lib/cn";

interface StepIndicatorProps {
  steps: readonly string[];
  currentStep: number;
}

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <ol className="flex items-center" aria-label="Progress">
      {steps.map((label, index) => {
        const isCurrent = index === currentStep;
        const isDone = index < currentStep;
        return (
          <li key={label} className={cn("flex items-center", index < steps.length - 1 && "flex-1")} aria-current={isCurrent ? "step" : undefined}>
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                  isDone && "bg-brand-600 text-white",
                  isCurrent && "bg-brand-50 text-brand-700 ring-2 ring-brand-600",
                  !isDone && !isCurrent && "bg-stone-100 text-stone-400",
                )}
              >
                {isDone ? <Check className="size-4" aria-hidden="true" /> : index + 1}
              </span>
              <span className={cn("hidden text-sm sm:inline", isCurrent ? "font-semibold text-stone-900" : isDone ? "font-medium text-stone-700" : "text-stone-400")}>{label}</span>
            </div>
            {index < steps.length - 1 && <span className={cn("mx-3 h-0.5 flex-1 rounded-full transition-colors", isDone ? "bg-brand-600" : "bg-stone-200")} aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
