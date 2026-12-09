interface StepIndicatorProps {
  steps: readonly string[];
  currentStep: number;
}

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <ol className="flex items-center gap-2" aria-label="Progress">
      {steps.map((label, index) => {
        const isCurrent = index === currentStep;
        const isDone = index < currentStep;
        return (
          <li key={label} className="flex flex-1 items-center gap-2" aria-current={isCurrent ? "step" : undefined}>
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                isCurrent ? "bg-indigo-600 text-white" : isDone ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-500"
              }`}
            >
              {index + 1}
            </span>
            <span className={`hidden text-sm sm:inline ${isCurrent ? "font-semibold text-slate-900" : "text-slate-500"}`}>
              {label}
            </span>
            {index < steps.length - 1 && <span className="h-px flex-1 bg-slate-200" />}
          </li>
        );
      })}
    </ol>
  );
}
