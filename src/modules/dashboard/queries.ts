import "server-only";

import { EventStatus, type Prisma } from "@prisma/client";

import { startOfToday } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import type { DashboardStats, EventCardData, EventSummary, RecentRegistration } from "./types";

const LIST_LIMIT = 5;

/** Every query below is scoped by organizationId: an organization only ever sees its own data. */
const eventSummarySelect = {
  id: true,
  name: true,
  slug: true,
  date: true,
  status: true,
  _count: { select: { registrations: true } },
} satisfies Prisma.EventSelect;

type EventSummaryRow = Prisma.EventGetPayload<{ select: typeof eventSummarySelect }>;

function toEventSummary({ _count, ...event }: EventSummaryRow): EventSummary {
  return { ...event, registrationCount: _count.registrations };
}

export async function getDashboardStats(organizationId: string): Promise<DashboardStats> {
  const today = startOfToday();
  const [totalEvents, activeEvents, totalRegistrations] = await Promise.all([
    prisma.event.count({ where: { organizationId } }),
    prisma.event.count({
      where: { organizationId, status: EventStatus.PUBLISHED, date: { gte: today } },
    }),
    prisma.registration.count({ where: { event: { organizationId } } }),
  ]);
  return { totalEvents, activeEvents, totalRegistrations };
}

export async function getUpcomingEvents(organizationId: string): Promise<EventSummary[]> {
  const events = await prisma.event.findMany({
    where: { organizationId, date: { gte: startOfToday() }, status: { not: EventStatus.CANCELLED } },
    orderBy: { date: "asc" },
    take: LIST_LIMIT,
    select: eventSummarySelect,
  });
  return events.map(toEventSummary);
}

export async function getPastEvents(organizationId: string): Promise<EventSummary[]> {
  const events = await prisma.event.findMany({
    where: { organizationId, date: { lt: startOfToday() } },
    orderBy: { date: "desc" },
    take: LIST_LIMIT,
    select: eventSummarySelect,
  });
  return events.map(toEventSummary);
}

export async function getRecentRegistrations(organizationId: string): Promise<RecentRegistration[]> {
  const registrations = await prisma.registration.findMany({
    where: { event: { organizationId } },
    orderBy: { createdAt: "desc" },
    take: LIST_LIMIT,
    select: {
      id: true,
      registrationCode: true,
      fullName: true,
      email: true,
      createdAt: true,
      event: { select: { name: true } },
      ticketCategory: { select: { name: true } },
    },
  });
  return registrations.map(({ event, ticketCategory, ...registration }) => ({
    ...registration,
    eventName: event.name,
    ticketCategoryName: ticketCategory.name,
  }));
}

/** Every event of the organization, soonest first. */
export async function getAllEvents(organizationId: string): Promise<EventSummary[]> {
  const events = await prisma.event.findMany({
    where: { organizationId },
    orderBy: { date: "desc" },
    select: eventSummarySelect,
  });
  return events.map(toEventSummary);
}

export interface EventCardFilters {
  status?: EventStatus;
  search?: string;
}

/** Events with the details needed for a card grid, optionally filtered by status and name. */
export async function getEventCards(organizationId: string, filters: EventCardFilters = {}): Promise<EventCardData[]> {
  const events = await prisma.event.findMany({
    where: {
      organizationId,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.search ? { name: { contains: filters.search, mode: "insensitive" as const } } : {}),
    },
    orderBy: { date: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      category: true,
      date: true,
      mode: true,
      venue: true,
      status: true,
      bannerUrl: true,
      maxRegistrations: true,
      _count: { select: { registrations: true } },
      ticketCategories: { select: { quantity: true } },
    },
  });

  return events.map(({ _count, ticketCategories, maxRegistrations, ...event }) => {
    const seats = ticketCategories.reduce((sum, category) => sum + category.quantity, 0);
    return { ...event, registrationCount: _count.registrations, capacity: maxRegistrations === null ? seats : Math.min(seats, maxRegistrations) };
  });
}

/** How many events the organization has in each status, for the filter tabs. */
export async function getEventStatusCounts(organizationId: string): Promise<Record<EventStatus, number>> {
  const rows = await prisma.event.groupBy({ by: ["status"], where: { organizationId }, _count: { _all: true } });
  const counts: Record<EventStatus, number> = { DRAFT: 0, PUBLISHED: 0, CLOSED: 0, CANCELLED: 0, TAKEN_DOWN: 0 };
  for (const row of rows) counts[row.status] = row._count._all;
  return counts;
}

/** Lightweight event list for the Ctrl+K quick switcher. */
export function getEventsForSearch(organizationId: string) {
  return prisma.event.findMany({
    where: { organizationId },
    orderBy: { updatedAt: "desc" },
    take: 50,
    select: { id: true, name: true, status: true },
  });
}
