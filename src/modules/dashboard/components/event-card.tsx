import { ArrowRight, CalendarDays, Globe, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate, formatDateTile } from "@/lib/format";
import type { EventCardData } from "../types";

/** Event summary card. Only the "View details" button navigates, so the card itself is not a click target. */
export function EventCard({ event }: { event: EventCardData }) {
  const percent = event.capacity > 0 ? Math.min(100, Math.round((event.registrationCount / event.capacity) * 100)) : 0;
  const location = event.mode === "ONLINE" ? "Online" : (event.venue ?? "Venue to be announced");
  const { month, day } = formatDateTile(event.date);

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div className="relative h-32 overflow-hidden border-b border-stone-200 bg-brand-50">
        {event.bannerUrl ? (
          <Image src={event.bannerUrl} alt="" width={640} height={256} unoptimized className="h-full w-full object-cover" />
        ) : (
          <div className="bg-dots flex size-full items-end gap-4 px-5 pb-4">
            <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-lg bg-white text-brand-800 ring-1 ring-brand-200" aria-hidden="true">
              <span className="text-[10px] font-semibold uppercase leading-none tracking-wider text-accent-600">{month}</span>
              <span className="font-display text-2xl font-semibold leading-none">{day}</span>
            </div>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded bg-white px-2 py-0.5 text-[11px] font-medium text-stone-700 shadow-sm">{event.category}</span>
        <span className="absolute right-3 top-3 rounded-md bg-white p-0.5 shadow-sm">
          <StatusBadge status={event.status} />
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-stone-900">{event.name}</h3>
        <ul className="space-y-1.5 text-xs text-stone-600">
          <li className="flex items-center gap-2">
            <CalendarDays className="size-3.5 shrink-0 text-stone-400" aria-hidden="true" />
            {formatDate(event.date)}
          </li>
          <li className="flex items-center gap-2">
            {event.mode === "ONLINE" ? <Globe className="size-3.5 shrink-0 text-stone-400" aria-hidden="true" /> : <MapPin className="size-3.5 shrink-0 text-stone-400" aria-hidden="true" />}
            <span className="truncate">{location}</span>
          </li>
        </ul>

        <div className="mt-auto pt-1">
          <div className="mb-1.5 flex items-baseline justify-between text-xs">
            <span className="font-medium text-stone-800">
              {event.registrationCount} {event.registrationCount === 1 ? "registration" : "registrations"}
            </span>
            {event.capacity > 0 && <span className="text-stone-600">{percent}% of {event.capacity}</span>}
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-stone-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Seats filled">
            <div className={percent >= 90 ? "h-full rounded-full bg-accent-500" : "h-full rounded-full bg-brand-600"} style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>

      <div className="border-t border-stone-200 p-3">
        <Link href={`/dashboard/events/${event.id}`} aria-label={`View details of ${event.name}`} className={buttonClasses({ variant: "secondary", className: "w-full" })}>
          View details
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
