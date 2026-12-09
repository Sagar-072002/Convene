import Link from "next/link";

import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/lib/format";
import type { EventSummary } from "../types";

interface EventListProps {
  events: EventSummary[];
  emptyMessage: string;
}

export function EventList({ events, emptyMessage }: EventListProps) {
  if (events.length === 0) return <EmptyState message={emptyMessage} />;

  return (
    <ul className="divide-y divide-slate-100">
      {events.map((event) => (
        <li key={event.id}>
          <Link
            href={`/dashboard/events/${event.id}`}
            className="flex items-center justify-between gap-3 py-3 transition hover:bg-slate-50"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{event.name}</p>
              <p className="text-xs text-slate-500">
                {formatDate(event.date)} · {event.registrationCount} registered
              </p>
            </div>
            <StatusBadge status={event.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
