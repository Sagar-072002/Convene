import "server-only";

import { prisma } from "@/lib/prisma";

export async function getPlatformStats() {
  const [organizations, activeOrganizations, events, publishedEvents, takenDownEvents, registrations] = await Promise.all([
    prisma.organization.count({ where: { role: "ORGANIZER" } }),
    prisma.organization.count({ where: { role: "ORGANIZER", isActive: true } }),
    prisma.event.count(),
    prisma.event.count({ where: { status: "PUBLISHED" } }),
    prisma.event.count({ where: { status: "TAKEN_DOWN" } }),
    prisma.registration.count(),
  ]);
  return { organizations, activeOrganizations, events, publishedEvents, takenDownEvents, registrations };
}

export async function getOrganizationsForAdmin(search?: string) {
  const organizations = await prisma.organization.findMany({
    where: {
      role: "ORGANIZER",
      ...(search
        ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { email: { contains: search, mode: "insensitive" } }] }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { id: true, name: true, email: true, phone: true, isActive: true, createdAt: true, _count: { select: { events: true } } },
  });

  // One grouped query instead of one count per organization.
  const registrationCounts = await prisma.registration.groupBy({ by: ["eventId"], _count: { _all: true } });
  const events = await prisma.event.findMany({ where: { organizationId: { in: organizations.map((organization) => organization.id) } }, select: { id: true, organizationId: true } });
  const registrationsByEvent = new Map(registrationCounts.map((row) => [row.eventId, row._count._all]));
  const registrationsByOrganization = new Map<string, number>();
  for (const event of events) {
    registrationsByOrganization.set(event.organizationId, (registrationsByOrganization.get(event.organizationId) ?? 0) + (registrationsByEvent.get(event.id) ?? 0));
  }

  return organizations.map(({ _count, ...organization }) => ({
    ...organization,
    eventCount: _count.events,
    registrationCount: registrationsByOrganization.get(organization.id) ?? 0,
  }));
}

export async function getEventsForAdmin(search?: string) {
  const events = await prisma.event.findMany({
    where: search ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { organization: { name: { contains: search, mode: "insensitive" } } }] } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      date: true,
      organization: { select: { name: true, isActive: true } },
      _count: { select: { registrations: true } },
    },
  });
  return events.map(({ _count, ...event }) => ({ ...event, registrationCount: _count.registrations }));
}
