import "server-only";

import type { Event } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { getRegistrationAvailability, type Availability, type CategoryCount } from "./availability";

const DEFAULT_CATEGORY_NAME = "General";
const DEFAULT_CATEGORY_QUANTITY = 100;

/** Ticket categories in display order, each with its current registration count. */
export async function getCategoryCounts(eventId: string): Promise<CategoryCount[]> {
  const categories = await prisma.ticketCategory.findMany({
    where: { eventId },
    orderBy: { position: "asc" },
    select: { id: true, name: true, quantity: true, _count: { select: { registrations: true } } },
  });
  return categories.map(({ _count, ...category }) => ({ ...category, registered: _count.registrations }));
}

/** Like getCategoryCounts, but gives a brand-new event one "General" category to start from. */
export async function getOrCreateCategoryCounts(eventId: string): Promise<CategoryCount[]> {
  const existing = await getCategoryCounts(eventId);
  if (existing.length > 0) return existing;

  await prisma.ticketCategory.create({ data: { eventId, name: DEFAULT_CATEGORY_NAME, quantity: DEFAULT_CATEGORY_QUANTITY, position: 0 } });
  return getCategoryCounts(eventId);
}

export async function getEventAvailability(event: Event): Promise<Availability> {
  const categories = await getCategoryCounts(event.id);
  return getRegistrationAvailability({
    status: event.status,
    eventDate: event.date,
    registrationStart: event.registrationStart,
    registrationEnd: event.registrationEnd,
    maxRegistrations: event.maxRegistrations,
    categories,
  });
}
