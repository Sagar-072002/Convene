"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { randomSlugSuffix, slugify } from "@/lib/slug";
import { saveImageFromForm, storage, UploadError } from "@/lib/storage";
import { eventSchema, type EventInput } from "@/lib/validations/event";
import type { FormState } from "@/types/form";

const MAX_SLUG_ATTEMPTS = 5;

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** Creates the event with a readable slug, retrying with a random suffix on collisions. */
async function createEventWithUniqueSlug(
  organizationId: string,
  input: EventInput,
  bannerUrl: string | null,
  logoUrl: string | null,
): Promise<{ id: string }> {
  const baseSlug = slugify(input.name);

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    const slug = attempt === 0 ? baseSlug : `${baseSlug}-${randomSlugSuffix()}`;
    try {
      return await prisma.event.create({
        data: { ...input, slug, organizationId, bannerUrl, logoUrl },
        select: { id: true },
      });
    } catch (error) {
      const isSlugCollision = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
      if (!isSlugCollision) throw error;
    }
  }
  throw new Error("Could not generate a unique event slug");
}

export async function createEventAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const parsed = eventSchema.safeParse({
    name: readString(formData, "name"),
    description: readString(formData, "description"),
    category: readString(formData, "category"),
    date: readString(formData, "date"),
    startTime: readString(formData, "startTime"),
    endTime: readString(formData, "endTime"),
    mode: readString(formData, "mode"),
    venue: readString(formData, "venue"),
    organizerName: readString(formData, "organizerName"),
    contactEmail: readString(formData, "contactEmail"),
    contactPhone: readString(formData, "contactPhone"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let bannerUrl: string | null = null;
  let logoUrl: string | null = null;
  let uploadingField: "banner" | "logo" = "banner";
  try {
    bannerUrl = await saveImageFromForm(formData.get("banner"), "banner");
    uploadingField = "logo";
    logoUrl = await saveImageFromForm(formData.get("logo"), "logo");
  } catch (error) {
    if (bannerUrl) await storage.remove(bannerUrl);
    if (error instanceof UploadError) {
      return { fieldErrors: { [uploadingField]: [error.message] } };
    }
    throw error;
  }

  let eventId: string;
  try {
    // The owner always comes from the session, never from the submitted form.
    eventId = (await createEventWithUniqueSlug(organization.id, parsed.data, bannerUrl, logoUrl)).id;
  } catch (error) {
    if (bannerUrl) await storage.remove(bannerUrl);
    if (logoUrl) await storage.remove(logoUrl);
    console.error("Event creation failed", error);
    return { message: "Something went wrong while creating the event. Please try again." };
  }

  redirect(`/dashboard/events/${eventId}`);
}
