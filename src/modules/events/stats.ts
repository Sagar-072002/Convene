import "server-only";

import type { Event } from "@prisma/client";

import { getRegistrationAvailability, type CategoryAvailability } from "@/modules/tickets/availability";
import { getCategoryCounts } from "@/modules/tickets/queries";

export interface EventStats {
  totalRegistrations: number;
  seatsRemaining: number;
  maxRegistrations: number | null;
  categories: CategoryAvailability[];
}

export async function getEventStats(event: Event): Promise<EventStats> {
  const categories = await getCategoryCounts(event.id);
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
  };
}
