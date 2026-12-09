import "server-only";

import type { Event } from "@prisma/client";

import { prisma } from "@/lib/prisma";

/**
 * Loads an event only if it belongs to the given organization. Returning null for
 * both "missing" and "someone else's" avoids revealing which event IDs exist.
 */
export function getOwnedEvent(eventId: string, organizationId: string): Promise<Event | null> {
  return prisma.event.findFirst({ where: { id: eventId, organizationId } });
}
