import "server-only";

import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { PARTICIPANTS_PAGE_SIZE, type ParticipantFilters } from "@/lib/validations/participant-filters";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** Builds the database filter. Always scoped to one event, which the caller has already proven the organization owns. */
export function buildParticipantWhere(eventId: string, filters: ParticipantFilters): Prisma.RegistrationWhereInput {
  const where: Prisma.RegistrationWhereInput = { eventId };

  if (filters.q) {
    where.OR = [
      { fullName: { contains: filters.q, mode: "insensitive" } },
      { email: { contains: filters.q, mode: "insensitive" } },
      { phone: { contains: filters.q, mode: "insensitive" } },
    ];
  }
  if (filters.category) where.ticketCategoryId = filters.category;

  // Dates are whole UTC days; "to" includes the entire last day.
  if (filters.from || filters.to) {
    where.createdAt = {
      ...(filters.from ? { gte: new Date(`${filters.from}T00:00:00.000Z`) } : {}),
      ...(filters.to ? { lt: new Date(new Date(`${filters.to}T00:00:00.000Z`).getTime() + ONE_DAY_MS) } : {}),
    };
  }
  return where;
}

const participantSelect = {
  id: true,
  registrationCode: true,
  fullName: true,
  email: true,
  phone: true,
  createdAt: true,
  checkedInAt: true,
  ticketCategory: { select: { id: true, name: true } },
} satisfies Prisma.RegistrationSelect;

export async function getParticipantPage(eventId: string, filters: ParticipantFilters) {
  const where = buildParticipantWhere(eventId, filters);
  const [total, participants] = await Promise.all([
    prisma.registration.count({ where }),
    prisma.registration.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * PARTICIPANTS_PAGE_SIZE,
      take: PARTICIPANTS_PAGE_SIZE,
      select: participantSelect,
    }),
  ]);
  return { total, participants, pageCount: Math.max(1, Math.ceil(total / PARTICIPANTS_PAGE_SIZE)) };
}

/** Everything matching the filters, for CSV export. */
export function getAllParticipants(eventId: string, filters: ParticipantFilters) {
  return prisma.registration.findMany({
    where: buildParticipantWhere(eventId, filters),
    orderBy: { createdAt: "asc" },
    select: { ...participantSelect, answers: true },
  });
}

/** A single registration, only if it belongs to the given event. */
export function getParticipant(eventId: string, registrationId: string) {
  return prisma.registration.findFirst({
    where: { id: registrationId, eventId },
    select: { ...participantSelect, answers: true },
  });
}
