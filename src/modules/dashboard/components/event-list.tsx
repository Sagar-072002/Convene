import { ChevronRight, CalendarPlus } from "lucide-react";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTile } from "@/lib/format";
import type { EventSummary } from "../types";

interface EventListProps {
  events: EventSummary[];
  emptyMessage: string;
  /** Show a "create event" button in the empty state. */
  emptyAction?: boolean;
}

export function EventList({ events, emptyMessage, emptyAction = false }: EventListProps) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarPlus}
        message={emptyMessage}
        action={
          emptyAction ? (
            <Link href="/dashboard/events/new" className={buttonClasses({ size: "sm" })}>
              Create event
            </Link>
          ) : undefined
        }
      />
    );
  }

  return (
    <ul className="-my-1 divide-y divide-slate-100">
      {events.map((event) => {
        const { month, day } = formatDateTile(event.date);
        return (
          <li key={event.id}>
            <Link href={`/dashboard/events/${event.id}`} className="group -mx-2 flex items-center gap-4 rounded-xl px-2 py-3 transition-colors hover:bg-slate-50">
              <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-indigo-50 text-indigo-700" aria-hidden="true">
                <span className="text-[10px] font-semibold uppercase leading-none tracking-wide">{month}</span>
                <span className="mt-0.5 text-lg font-bold leading-none">{day}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-700">{event.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {event.registrationCount} {event.registrationCount === 1 ? "registration" : "registrations"}
                </p>
              </div>
              <StatusBadge status={event.status} />
              <ChevronRight className="hidden size-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500 sm:block" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
