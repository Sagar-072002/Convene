import "server-only";

import type { Event } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { PUBLIC_STATUSES } from "@/modules/publishing/status";

/** Only published or closed events of active organizations are public; drafts, cancelled and taken-down events look like they do not exist. */
export function getPublicEventBySlug(slug: string): Promise<Event | null> {
  return prisma.event.findFirst({ where: { slug, status: { in: PUBLIC_STATUSES }, organization: { isActive: true } } });
}
