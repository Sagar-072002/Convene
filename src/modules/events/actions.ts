"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { readString } from "@/lib/form-data";
import { prisma } from "@/lib/prisma";
import { randomSlugSuffix, slugify } from "@/lib/slug";
import { saveImageFromForm, storage, UploadError } from "@/lib/storage";
import { eventSchema, type EventInput } from "@/lib/validations/event";
import { landingPageConfigSchema } from "@/lib/validations/landing-page";
import { collectUploadedImageUrls } from "@/modules/landing-page/defaults";
import type { FormState } from "@/types/form";
import { getOwnedEvent } from "./queries";

const MAX_SLUG_ATTEMPTS = 5;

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

export type DeleteEventResult = { ok: false; message: string };

/**
 * Permanently deletes an event with its registrations, form, tickets and landing page.
 * The caller must type the event's exact name, which guards against accidental clicks.
 */
export async function deleteEventAction(eventId: string, confirmationName: string): Promise<DeleteEventResult> {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) return { ok: false, message: "Event not found." };
  if (confirmationName !== event.name) return { ok: false, message: "The name you typed does not match the event name." };

  const landingPage = await prisma.landingPage.findUnique({ where: { eventId } });
  const landingConfig = landingPageConfigSchema.safeParse(
    landingPage && { template: landingPage.template, hero: landingPage.hero, theme: landingPage.theme, sections: landingPage.sections },
  );
  const imageUrls = [event.bannerUrl, event.logoUrl, ...(landingConfig.success ? collectUploadedImageUrls(landingConfig.data) : [])];

  try {
    // Registrations reference ticket categories, so they are removed first.
    await prisma.$transaction([prisma.registration.deleteMany({ where: { eventId } }), prisma.event.delete({ where: { id: eventId } })]);
  } catch (error) {
    console.error("Deleting event failed", error);
    return { ok: false, message: "Could not delete the event. Please try again." };
  }

  await Promise.all(imageUrls.filter((url): url is string => Boolean(url)).map((url) => storage.remove(url)));
  revalidatePath("/dashboard");
  redirect("/dashboard");
}
