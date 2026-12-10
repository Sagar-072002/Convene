import Link from "next/link";

import { EmptyState } from "@/components/ui/empty-state";
import type { EventCardData } from "../types";

export function TopEvents({ events }: { events: EventCardData[] }) {
  const ranked = [...events].filter((event) => event.registrationCount > 0).sort((a, b) => b.registrationCount - a.registrationCount).slice(0, 5);
  if (ranked.length === 0) return <EmptyState message="Your best performing events will be ranked here once people register." />;

  const max = ranked[0].registrationCount;
  return (
    <ol className="space-y-4">
      {ranked.map((event, index) => (
        <li key={event.id}>
          <Link href={`/dashboard/events/${event.id}`} className="group block">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-baseline gap-2">
                <span className="font-display text-base font-semibold text-stone-400">{index + 1}</span>
                <span className="truncate font-medium text-stone-900 group-hover:text-brand-700">{event.name}</span>
              </span>
              <span className="shrink-0 tabular-nums text-stone-600">{event.registrationCount}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-100">
              <div className={index === 0 ? "h-full rounded-full bg-accent-500" : "h-full rounded-full bg-brand-600"} style={{ width: `${(event.registrationCount / max) * 100}%` }} />
            </div>
          </Link>
        </li>
      ))}
    </ol>
  );
}
