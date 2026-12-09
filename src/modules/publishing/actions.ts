"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getCurrentOrganization } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getOwnedEvent } from "@/modules/events/queries";
import { getOrCreateFormFields } from "@/modules/form-builder/queries";
import { getOrCreateLandingPage } from "@/modules/landing-page/queries";
import { canTransition, ORGANIZER_TARGET_STATUSES } from "./status";

export type ChangeStatusResult = { ok: true } | { ok: false; message: string };

const targetSchema = z.enum(ORGANIZER_TARGET_STATUSES);

export async function changeEventStatusAction(eventId: string, target: unknown): Promise<ChangeStatusResult> {
  const organization = await getCurrentOrganization();
  if (!organization) return { ok: false, message: "Please log in again." };
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) return { ok: false, message: "Event not found." };

  const parsedTarget = targetSchema.safeParse(target);
  if (!parsedTarget.success) return { ok: false, message: "Unknown status." };
  const nextStatus = parsedTarget.data;

  if (!canTransition(event.status, nextStatus)) {
    return { ok: false, message: "This change is not allowed for the event's current status." };
  }

  if (nextStatus === "PUBLISHED") {
    const categoryCount = await prisma.ticketCategory.count({ where: { eventId } });
    if (categoryCount === 0) {
      return { ok: false, message: "Add at least one ticket category before publishing." };
    }
    // Make sure the page and form are saved, so the public page never has to create them.
    await getOrCreateLandingPage(event);
    await getOrCreateFormFields(eventId);
  }

  await prisma.event.update({ where: { id: eventId }, data: { status: nextStatus } });

  revalidatePath(`/dashboard/events/${eventId}`);
  revalidatePath("/dashboard");
  revalidatePath(`/event/${event.slug}`);
  return { ok: true };
}
