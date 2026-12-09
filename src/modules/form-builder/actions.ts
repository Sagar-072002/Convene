"use server";

import { revalidatePath } from "next/cache";

import { getCurrentOrganization } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { formBuilderSchema } from "@/lib/validations/form-builder";
import { getOwnedEvent } from "@/modules/events/queries";

export type SaveFormResult = { ok: true } | { ok: false; message: string };

export async function saveRegistrationFormAction(eventId: string, fields: unknown): Promise<SaveFormResult> {
  const organization = await getCurrentOrganization();
  if (!organization) return { ok: false, message: "Please log in again." };
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) return { ok: false, message: "Event not found." };

  const parsed = formBuilderSchema.safeParse(fields);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid form" };
  }
  const submitted = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.formField.findMany({ where: { eventId }, select: { id: true } });
      const existingIds = new Set(existing.map((field) => field.id));
      const submittedIds = new Set(submitted.map((field) => field.id));

      // Only fields that belong to this event are ever updated or deleted.
      await tx.formField.deleteMany({ where: { eventId, id: { notIn: [...submittedIds] } } });

      for (const [position, field] of submitted.entries()) {
        const data = {
          presetKey: field.presetKey,
          label: field.label,
          type: field.type,
          required: field.required,
          options: field.options,
          validation: field.validation,
          position,
        };
        if (existingIds.has(field.id)) {
          await tx.formField.update({ where: { id: field.id }, data });
        } else {
          await tx.formField.create({ data: { ...data, id: field.id, eventId } });
        }
      }
    });
  } catch (error) {
    console.error("Saving registration form failed", error);
    return { ok: false, message: "Could not save the form. Please try again." };
  }

  revalidatePath(`/dashboard/events/${eventId}/form`);
  revalidatePath(`/event/${event.slug}`);
  return { ok: true };
}
