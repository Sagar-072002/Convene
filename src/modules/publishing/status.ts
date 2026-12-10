import type { EventStatus } from "@prisma/client";

/** Status changes an organizer may make. Cancelled and taken-down events are locked. */
const ALLOWED_TRANSITIONS: Record<EventStatus, readonly EventStatus[]> = {
  DRAFT: ["PUBLISHED", "CANCELLED"],
  PUBLISHED: ["DRAFT", "CLOSED", "CANCELLED"],
  CLOSED: ["PUBLISHED", "DRAFT", "CANCELLED"],
  CANCELLED: [],
  TAKEN_DOWN: [],
};

export const ORGANIZER_TARGET_STATUSES = ["PUBLISHED", "DRAFT", "CLOSED", "CANCELLED"] as const;
export type OrganizerTargetStatus = (typeof ORGANIZER_TARGET_STATUSES)[number];

export function canTransition(from: EventStatus, to: EventStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

/** Statuses in which the public page is visible. */
export const PUBLIC_STATUSES: EventStatus[] = ["PUBLISHED", "CLOSED"];
