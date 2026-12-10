import "server-only";

import type { Event } from "@prisma/client";

import { fillDailyCounts, type DailyCount } from "@/lib/chart";
import { prisma } from "@/lib/prisma";
import { getRegistrationAvailability, type CategoryAvailability } from "@/modules/tickets/availability";
import { getCategoryCounts } from "@/modules/tickets/queries";

export interface EventStats {
  totalRegistrations: number;
  seatsRemaining: number;
  maxRegistrations: number | null;
  categories: CategoryAvailability[];
  checkedIn: number;
}

export async function getEventStats(event: Event): Promise<EventStats> {
  const [categories, checkedIn] = await Promise.all([getCategoryCounts(event.id), prisma.registration.count({ where: { eventId: event.id, checkedInAt: { not: null } } })]);
  const availability = getRegistrationAvailability({
    status: event.status,
    eventDate: event.date,
    registrationStart: event.registrationStart,
    registrationEnd: event.registrationEnd,
    maxRegistrations: event.maxRegistrations,
    categories,
  });
  return {
    totalRegistrations: availability.totalRegistered,
    seatsRemaining: availability.totalRemaining,
    maxRegistrations: event.maxRegistrations,
    categories: availability.categories,
    checkedIn,
  };
}

export const CHART_HISTORY_DAYS = 30;

/** Registrations per UTC day for the last 30 days, including days with none. */
export async function getRegistrationsPerDay(eventId: string): Promise<DailyCount[]> {
  const since = new Date(Date.now() - CHART_HISTORY_DAYS * 24 * 60 * 60 * 1000);
  const rows = await prisma.$queryRaw<{ day: Date; count: number }[]>`
    SELECT date_trunc('day', "createdAt" AT TIME ZONE 'UTC') AS day, COUNT(*)::int AS count
    FROM "registrations"
    WHERE "eventId" = ${eventId} AND "createdAt" >= ${since}
    GROUP BY 1
    ORDER BY 1
  `;
  return fillDailyCounts(
    rows.map((row) => ({ date: new Date(row.day).toISOString().slice(0, 10), count: row.count })),
    CHART_HISTORY_DAYS,
  );
}
