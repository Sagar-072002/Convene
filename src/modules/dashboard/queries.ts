import "server-only";

import { EventStatus, type Prisma } from "@prisma/client";

import { startOfToday } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import type { DashboardStats, EventSummary, RecentRegistration } from "./types";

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
