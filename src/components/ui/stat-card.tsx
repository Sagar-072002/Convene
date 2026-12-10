import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/cn";

type StatTone = "indigo" | "emerald" | "amber" | "sky" | "rose" | "slate";

const TONES: Record<StatTone, string> = {
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  sky: "bg-sky-50 text-sky-600",
  rose: "bg-rose-50 text-rose-600",
  slate: "bg-slate-100 text-slate-600",
};

interface StatCardProps {
  label: string;
  value: number;
  icon?: LucideIcon;
  tone?: StatTone;
  /** Small supporting line under the number. */
  hint?: string;
}

export function StatCard({ label, value, icon: Icon, tone = "indigo", hint }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value.toLocaleString("en-IN")}</p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        {Icon && (
          <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", TONES[tone])} aria-hidden="true">
            <Icon className="size-5" />
          </span>
        )}
      </div>
    </div>
  );
}
