import "server-only";

import { prisma } from "@/lib/prisma";
import type { Answers } from "@/lib/validations/registration-answers";
import { getRegistrationAvailability, type ClosedReason } from "@/modules/tickets/availability";
import { generateRegistrationCode } from "./code";

export interface NewRegistration {
  eventId: string;
  ticketCategoryId: string;
  fullName: string;
  email: string;
  phone: string | null;
  answers: Answers;
}

export type RegistrationFailure =
  | { ok: false; reason: "CLOSED"; closedReason: ClosedReason }
  | { ok: false; reason: "INVALID_CATEGORY" | "CATEGORY_SOLD_OUT" | "DUPLICATE_EMAIL" };

export type RegistrationOutcome = { ok: true; registrationCode: string; ticketCategoryName: string } | RegistrationFailure;

const MAX_CODE_ATTEMPTS = 5;

/**
 * Creates a registration only if seats are really available. The event row is locked for the
 * duration of the transaction, so concurrent registrations for the same event are processed one
 * at a time and two people can never take the last seat.
 */
export function createRegistration(input: NewRegistration): Promise<RegistrationOutcome> {
  return prisma.$transaction(
    async (tx): Promise<RegistrationOutcome> => {
      await tx.$queryRaw`SELECT id FROM "events" WHERE id = ${input.eventId} FOR UPDATE`;

      const event = await tx.event.findUnique({ where: { id: input.eventId } });
      if (!event) return { ok: false, reason: "CLOSED", closedReason: "NOT_PUBLISHED" };

      const categories = await tx.ticketCategory.findMany({
        where: { eventId: input.eventId },
        orderBy: { position: "asc" },
        select: { id: true, name: true, quantity: true, _count: { select: { registrations: true } } },
      });

      const availability = getRegistrationAvailability({
        status: event.status,
        eventDate: event.date,
        registrationStart: event.registrationStart,
        registrationEnd: event.registrationEnd,
        maxRegistrations: event.maxRegistrations,
        categories: categories.map(({ _count, ...category }) => ({ ...category, registered: _count.registrations })),
      });
      if (!availability.isOpen && availability.closedReason) {
        return { ok: false, reason: "CLOSED", closedReason: availability.closedReason };
      }

      const chosen = availability.categories.find((category) => category.id === input.ticketCategoryId);
      if (!chosen) return { ok: false, reason: "INVALID_CATEGORY" };
      if (!chosen.isAvailable) return { ok: false, reason: "CATEGORY_SOLD_OUT" };

      const duplicate = await tx.registration.findUnique({
        where: { eventId_email: { eventId: input.eventId, email: input.email } },
        select: { id: true },
      });
      if (duplicate) return { ok: false, reason: "DUPLICATE_EMAIL" };

      let registrationCode = generateRegistrationCode();
      for (let attempt = 1; attempt < MAX_CODE_ATTEMPTS; attempt++) {
        const taken = await tx.registration.findUnique({ where: { registrationCode }, select: { id: true } });
        if (!taken) break;
        registrationCode = generateRegistrationCode();
      }

      await tx.registration.create({
        data: {
          registrationCode,
          eventId: input.eventId,
          ticketCategoryId: input.ticketCategoryId,
          fullName: input.fullName,
          email: input.email,
          phone: input.phone,
          answers: input.answers,
        },
      });
      return { ok: true, registrationCode, ticketCategoryName: chosen.name };
    },
    { maxWait: 10000, timeout: 20000 },
  );
}
