"use server";

import { revalidatePath } from "next/cache";

import { getCurrentOrganization } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { ticketsPayloadSchema } from "@/lib/validations/tickets";
import { getOwnedEvent } from "@/modules/events/queries";

export type SaveTicketsResult = { ok: true } | { ok: false; message: string };

class TicketRuleError extends Error {}

export async function saveTicketsAction(eventId: string, payload: unknown): Promise<SaveTicketsResult> {
  const organization = await getCurrentOrganization();
  if (!organization) return { ok: false, message: "Please log in again." };
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) return { ok: false, message: "Event not found." };

  const parsed = ticketsPayloadSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid ticket settings" };
  const { settings, categories } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.ticketCategory.findMany({
        where: { eventId },
        select: { id: true, name: true, _count: { select: { registrations: true } } },
      });
      const existingById = new Map(existing.map((category) => [category.id, category]));
      const submittedIds = new Set(categories.map((category) => category.id));

      // Never silently drop or shrink categories that people have already registered for.
      for (const category of existing) {
        if (!submittedIds.has(category.id) && category._count.registrations > 0) {
          throw new TicketRuleError(`"${category.name}" already has registrations and cannot be removed.`);
        }
      }
      for (const category of categories) {
        const registered = existingById.get(category.id)?._count.registrations ?? 0;
        if (category.quantity < registered) {
          throw new TicketRuleError(`"${category.name}" already has ${registered} registrations, so its quantity cannot be lower than that.`);
        }
      }
      const totalRegistered = existing.reduce((sum, category) => sum + category._count.registrations, 0);
      if (settings.maxRegistrations !== null && settings.maxRegistrations < totalRegistered) {
        throw new TicketRuleError(`The event already has ${totalRegistered} registrations, so the limit cannot be lower than that.`);
      }

      await tx.event.update({
        where: { id: eventId },
        data: {
          maxRegistrations: settings.maxRegistrations,
          registrationStart: settings.registrationStart ? new Date(settings.registrationStart) : null,
          registrationEnd: settings.registrationEnd ? new Date(settings.registrationEnd) : null,
        },
      });

      await tx.ticketCategory.deleteMany({ where: { eventId, id: { notIn: [...submittedIds] } } });
      for (const [position, category] of categories.entries()) {
        const data = { name: category.name, quantity: category.quantity, position };
        if (existingById.has(category.id)) {
          await tx.ticketCategory.update({ where: { id: category.id }, data });
        } else {
          await tx.ticketCategory.create({ data: { ...data, id: category.id, eventId } });
        }
      }
    });
  } catch (error) {
    if (error instanceof TicketRuleError) return { ok: false, message: error.message };
    console.error("Saving ticket categories failed", error);
    return { ok: false, message: "Could not save ticket settings. Please try again." };
  }

  revalidatePath(`/dashboard/events/${eventId}/tickets`);
  revalidatePath(`/event/${event.slug}`);
  return { ok: true };
}
