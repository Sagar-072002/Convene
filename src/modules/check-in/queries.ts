import "server-only";

import { prisma } from "@/lib/prisma";

export interface RosterEntry {
  id: string;
  fullName: string;
  email: string;
  registrationCode: string;
  ticketCategoryName: string;
  checkedInAt: Date | null;
}

const ROSTER_LIMIT = 500;

/** Everyone registered for the event, A to Z, for the check-in desk. */
export async function getCheckInRoster(eventId: string): Promise<RosterEntry[]> {
  const registrations = await prisma.registration.findMany({
    where: { eventId },
    orderBy: { fullName: "asc" },
    take: ROSTER_LIMIT,
    select: { id: true, fullName: true, email: true, registrationCode: true, checkedInAt: true, ticketCategory: { select: { name: true } } },
  });
  return registrations.map(({ ticketCategory, ...registration }) => ({ ...registration, ticketCategoryName: ticketCategory.name }));
}

export async function getCheckInCounts(eventId: string): Promise<{ total: number; checkedIn: number }> {
  const [total, checkedIn] = await Promise.all([
    prisma.registration.count({ where: { eventId } }),
    prisma.registration.count({ where: { eventId, checkedInAt: { not: null } } }),
  ]);
  return { total, checkedIn };
}
