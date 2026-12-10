import { Armchair, Layers, ScanLine, Users } from "lucide-react";

import { SectionCard } from "@/components/ui/section-card";
import { StatCard } from "@/components/ui/stat-card";
import type { EventStats } from "../stats";

export function EventStatCards({ stats }: { stats: EventStats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Registrations" value={stats.totalRegistrations} icon={Users} />
      <StatCard label="Seats left" value={stats.seatsRemaining} icon={Armchair} hint={stats.maxRegistrations !== null ? `Event limit: ${stats.maxRegistrations}` : undefined} />
      <StatCard label="Checked in" value={stats.checkedIn} icon={ScanLine} hint={stats.totalRegistrations > 0 ? `${Math.round((stats.checkedIn / stats.totalRegistrations) * 100)}% of registered` : "No one registered yet"} />
      <StatCard label="Ticket types" value={stats.categories.length} icon={Layers} />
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
                  <span className="font-medium text-stone-900">{category.name}</span>
                  <span className="text-xs text-stone-500">
                    <span className="font-semibold text-stone-700">{category.registered}</span> / {category.quantity} · {category.remaining} left
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${category.name} filled`}>
                  <div className={percent >= 90 ? "h-full rounded-full bg-accent-500" : "h-full rounded-full bg-brand-600"} style={{ width: `${percent}%` }} />
                </div>
              </li>
            );
          })}
          {stats.categories.length === 0 && <li className="text-sm text-stone-500">No ticket categories yet.</li>}
        </ul>
      </SectionCard>
    </>
  );
}
