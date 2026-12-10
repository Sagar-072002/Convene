import { SectionCard } from "@/components/ui/section-card";
import { StatCard } from "@/components/ui/stat-card";
import type { EventStats } from "../stats";

export function EventStatsPanel({ stats }: { stats: EventStats }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total registrations" value={stats.totalRegistrations} />
        <StatCard label="Seats remaining" value={stats.seatsRemaining} />
        <StatCard label="Ticket categories" value={stats.categories.length} />
      </div>
      <SectionCard title="Registrations by ticket category">
        <ul className="space-y-3">
          {stats.categories.map((category) => {
            const percent = category.quantity === 0 ? 0 : Math.min(100, Math.round((category.registered / category.quantity) * 100));
            return (
              <li key={category.id}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium text-slate-900">{category.name}</span>
                  <span className="text-slate-600">
                    {category.registered} / {category.quantity} registered · {category.remaining} left
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${category.name} filled`}>
                  <div className="h-full rounded-full bg-indigo-500" style={{ width: `${percent}%` }} />
                </div>
              </li>
            );
          })}
          {stats.categories.length === 0 && <li className="text-sm text-slate-500">No ticket categories yet.</li>}
        </ul>
        {stats.maxRegistrations !== null && <p className="mt-3 text-xs text-slate-500">Event-wide limit: {stats.maxRegistrations} registrations.</p>}
      </SectionCard>
    </div>
  );
}
