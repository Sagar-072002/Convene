import { CalendarDays, Globe, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/lib/format";
import type { EventCardData } from "../types";

export function EventCard({ event }: { event: EventCardData }) {
  const percent = event.capacity > 0 ? Math.min(100, Math.round((event.registrationCount / event.capacity) * 100)) : 0;
  const location = event.mode === "ONLINE" ? "Online" : (event.venue ?? "Venue to be announced");

  return (
    <Link
      href={`/dashboard/events/${event.id}`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative h-36 overflow-hidden bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-700">
        {event.bannerUrl ? (
          <Image src={event.bannerUrl} alt="" width={640} height={288} unoptimized className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 0, transparent 40%), radial-gradient(circle at 80% 80%, white 0, transparent 35%)" }} aria-hidden="true" />
        )}
        <div className="absolute left-3 top-3 rounded-full bg-black/35 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur">{event.category}</div>
        <div className="absolute right-3 top-3">
          <StatusBadge status={event.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900 group-hover:text-indigo-700">{event.name}</h3>
        <ul className="space-y-1.5 text-xs text-slate-500">
          <li className="flex items-center gap-2">
            <CalendarDays className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            {formatDate(event.date)}
          </li>
          <li className="flex items-center gap-2">
            {event.mode === "ONLINE" ? <Globe className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" /> : <MapPin className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />}
            <span className="truncate">{location}</span>
          </li>
        </ul>

        <div className="mt-auto pt-1">
          <div className="mb-1.5 flex items-baseline justify-between text-xs">
            <span className="font-medium text-slate-700">
              {event.registrationCount} {event.registrationCount === 1 ? "registration" : "registrations"}
            </span>
            {event.capacity > 0 && <span className="text-slate-400">{percent}% of {event.capacity}</span>}
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Seats filled">
            <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>
    </Link>
  );
}
