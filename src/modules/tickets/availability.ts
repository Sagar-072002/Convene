import type { EventStatus } from "@prisma/client";

export type ClosedReason = "NOT_PUBLISHED" | "CLOSED" | "NOT_STARTED" | "ENDED" | "SOLD_OUT";

export interface CategoryCount {
  id: string;
  name: string;
  quantity: number;
  registered: number;
}

export interface CategoryAvailability extends CategoryCount {
  remaining: number;
  isAvailable: boolean;
}

export interface AvailabilityInput {
  status: EventStatus;
  /** Calendar date of the event (UTC midnight). Registration always ends once that day is over. */
  eventDate: Date;
  registrationStart: Date | null;
  registrationEnd: Date | null;
  maxRegistrations: number | null;
  categories: CategoryCount[];
  now?: Date;
}

export interface Availability {
  isOpen: boolean;
  closedReason: ClosedReason | null;
  totalRegistered: number;
  /** Seats left across the whole event, honouring both category quantities and the event-wide limit. */
  totalRemaining: number;
  categories: CategoryAvailability[];
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Single source of truth for "can people register right now, and for how many seats".
 * The public page uses it to display seats; the registration action uses it again inside the
 * registration transaction, so the page and the server can never disagree.
 */
export function getRegistrationAvailability(input: AvailabilityInput): Availability {
  const now = input.now ?? new Date();
  const totalRegistered = input.categories.reduce((sum, category) => sum + category.registered, 0);
  const eventRemaining = input.maxRegistrations === null ? Number.POSITIVE_INFINITY : Math.max(0, input.maxRegistrations - totalRegistered);

  const categories = input.categories.map<CategoryAvailability>((category) => {
    const remaining = Math.max(0, Math.min(category.quantity - category.registered, eventRemaining));
    return { ...category, remaining, isAvailable: remaining > 0 };
  });

  const categorySeatsLeft = input.categories.reduce((sum, category) => sum + Math.max(0, category.quantity - category.registered), 0);
  const totalRemaining = Math.min(categorySeatsLeft, eventRemaining);

  let closedReason: ClosedReason | null = null;
  const eventIsOver = now.getTime() >= input.eventDate.getTime() + ONE_DAY_MS;
  if (input.status === "CLOSED") closedReason = "CLOSED";
  else if (input.status !== "PUBLISHED") closedReason = "NOT_PUBLISHED";
  else if (input.registrationStart && now < input.registrationStart) closedReason = "NOT_STARTED";
  else if ((input.registrationEnd && now > input.registrationEnd) || eventIsOver) closedReason = "ENDED";
  else if (totalRemaining === 0) closedReason = "SOLD_OUT";

  return { isOpen: closedReason === null, closedReason, totalRegistered, totalRemaining, categories };
}

export const CLOSED_REASON_MESSAGES: Record<ClosedReason, string> = {
  NOT_PUBLISHED: "This event is not open for registration.",
  CLOSED: "Registrations for this event are closed.",
  NOT_STARTED: "Registration has not opened yet.",
  ENDED: "The registration period has ended.",
  SOLD_OUT: "This event is sold out.",
};
