import type { LucideIcon } from "lucide-react";

import { Sparkline } from "./sparkline";

interface StatCardProps {
  label: string;
  value: number;
  icon?: LucideIcon;
  /** Small supporting line under the number. */
  hint?: string;
  /** Recent values, drawn as a small trend line. */
  spark?: number[];
  /** Show the value as a percentage. */
  percent?: boolean;
}

/** A figure with its label, an optional trend line and a hint. Deliberately plain: the number is the hero. */
export function StatCard({ label, value, icon: Icon, hint, spark, percent = false }: StatCardProps) {
  return (
    <div className="flex min-w-0 flex-col justify-between rounded-xl border border-stone-200 bg-white p-5">
      <div>
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
          {Icon && <Icon className="size-3.5 text-stone-400" aria-hidden="true" />}
          {label}
        </p>
        <div className="mt-3 flex items-end justify-between gap-3">
          <p className="font-display text-4xl font-semibold leading-none tracking-tight text-stone-900">
            {value.toLocaleString("en-IN")}
            {percent && <span className="text-2xl text-stone-400">%</span>}
          </p>
          {spark && spark.length > 1 && <Sparkline values={spark} className="h-9 w-24 shrink-0" />}
        </div>
      </div>
      {hint && <p className="mt-3 text-xs text-stone-500">{hint}</p>}
    </div>
  );
}
