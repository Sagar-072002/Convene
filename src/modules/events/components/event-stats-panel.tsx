import { Armchair, Layers, Users } from "lucide-react";

import { SectionCard } from "@/components/ui/section-card";
import { StatCard } from "@/components/ui/stat-card";
import type { EventStats } from "../stats";

export function EventStatCards({ stats }: { stats: EventStats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total registrations" value={stats.totalRegistrations} icon={Users} tone="indigo" />
        <StatCard label="Seats remaining" value={stats.seatsRemaining} icon={Armchair} tone="emerald" hint={stats.maxRegistrations !== null ? `Event limit: ${stats.maxRegistrations}` : undefined} />
        <StatCard label="Ticket categories" value={stats.categories.length} icon={Layers} tone="sky" />
    </div>
  );
}

export function CategoryBreakdown({ stats }: { stats: EventStats }) {
  return (
    <>
      <SectionCard title="Registrations by ticket category" description="How full each category is">
        <ul className="space-y-4">
          {stats.categories.map((category) => {
            const percent = category.quantity === 0 ? 0 : Math.min(100, Math.round((category.registered / category.quantity) * 100));
            return (
              <li key={category.id}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium text-slate-900">{category.name}</span>
                  <span className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{category.registered}</span> / {category.quantity} · {category.remaining} left
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${category.name} filled`}>
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${percent}%` }} />
                </div>
              </li>
            );
          })}
          {stats.categories.length === 0 && <li className="text-sm text-slate-500">No ticket categories yet.</li>}
        </ul>
      </SectionCard>
    </>
  );
}
