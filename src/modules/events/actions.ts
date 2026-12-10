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
import { eventSchema, eventUpdateSchema, type EventInput } from "@/lib/validations/event";
import { landingPageConfigSchema } from "@/lib/validations/landing-page";
import { collectUploadedImageUrls, stripUploadedImages } from "@/modules/landing-page/defaults";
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

const EVENT_TEXT_FIELDS = ["name", "description", "category", "date", "startTime", "endTime", "mode", "venue", "organizerName", "contactEmail", "contactPhone"] as const;

function readEventFields(formData: FormData): Record<(typeof EVENT_TEXT_FIELDS)[number], string> {
  return Object.fromEntries(EVENT_TEXT_FIELDS.map((field) => [field, readString(formData, field)])) as Record<(typeof EVENT_TEXT_FIELDS)[number], string>;
}

export async function createEventAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const parsed = eventSchema.safeParse(readEventFields(formData));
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

export async function updateEventAction(eventId: string, _prevState: FormState, formData: FormData): Promise<FormState> {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) return { message: "Event not found." };
  if (event.status === "CANCELLED" || event.status === "TAKEN_DOWN") {
    return { message: "Cancelled or taken-down events cannot be edited." };
  }

  const parsed = eventUpdateSchema.safeParse(readEventFields(formData));
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let newBannerUrl: string | null = null;
  let newLogoUrl: string | null = null;
  let uploadingField: "banner" | "logo" = "banner";
  try {
    newBannerUrl = await saveImageFromForm(formData.get("banner"), "banner");
    uploadingField = "logo";
    newLogoUrl = await saveImageFromForm(formData.get("logo"), "logo");
  } catch (error) {
    if (newBannerUrl) await storage.remove(newBannerUrl);
    if (error instanceof UploadError) return { fieldErrors: { [uploadingField]: [error.message] } };
    throw error;
  }

  try {
    // The slug is never changed, so the public link stays stable after editing.
    await prisma.event.update({
      where: { id: eventId },
      data: { ...parsed.data, bannerUrl: newBannerUrl ?? event.bannerUrl, logoUrl: newLogoUrl ?? event.logoUrl },
    });
  } catch (error) {
    if (newBannerUrl) await storage.remove(newBannerUrl);
    if (newLogoUrl) await storage.remove(newLogoUrl);
    console.error("Event update failed", error);
    return { message: "Something went wrong while saving the event. Please try again." };
  }

  // Replaced images are no longer referenced, so remove the old files.
  if (newBannerUrl && event.bannerUrl) await storage.remove(event.bannerUrl);
  if (newLogoUrl && event.logoUrl) await storage.remove(event.logoUrl);

  revalidatePath(`/dashboard/events/${eventId}`);
  revalidatePath(`/event/${event.slug}`);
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

export type DuplicateEventResult = { ok: false; message: string };

/**
 * Creates a draft copy of an event: same details, landing page, form and ticket categories, but no
 * registrations and no uploaded images (so the two events never share a stored file).
 */
export async function duplicateEventAction(eventId: string): Promise<DuplicateEventResult> {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);
  const source = await getOwnedEvent(eventId, organization.id);
  if (!source) return { ok: false, message: "Event not found." };

  const [landingPage, formFields, ticketCategories] = await Promise.all([
    prisma.landingPage.findUnique({ where: { eventId } }),
    prisma.formField.findMany({ where: { eventId }, orderBy: { position: "asc" } }),
    prisma.ticketCategory.findMany({ where: { eventId }, orderBy: { position: "asc" } }),
  ]);

  const parsedLanding = landingPage
    ? landingPageConfigSchema.safeParse({ template: landingPage.template, hero: landingPage.hero, theme: landingPage.theme, sections: landingPage.sections })
    : null;
  const landingData = parsedLanding?.success ? stripUploadedImages(parsedLanding.data) : null;

  const name = `${source.name} (Copy)`.slice(0, 120);
  const baseSlug = slugify(name);

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    const slug = attempt === 0 ? baseSlug : `${baseSlug}-${randomSlugSuffix()}`;
    try {
      const copy = await prisma.event.create({
        data: {
          organizationId: organization.id,
          name,
          slug,
          description: source.description,
          category: source.category,
          date: source.date,
          startTime: source.startTime,
          endTime: source.endTime,
          mode: source.mode,
          venue: source.venue,
          organizerName: source.organizerName,
          contactEmail: source.contactEmail,
          contactPhone: source.contactPhone,
          maxRegistrations: source.maxRegistrations,
          status: "DRAFT",
          ...(landingData ? { landingPage: { create: { template: landingData.template, hero: landingData.hero, theme: landingData.theme, sections: landingData.sections } } } : {}),
          formFields: {
            create: formFields.map((field) => ({
              label: field.label,
              type: field.type,
              required: field.required,
              presetKey: field.presetKey,
              position: field.position,
              ...(field.options !== null ? { options: field.options } : {}),
              ...(field.validation !== null ? { validation: field.validation } : {}),
            })),
          },
          ticketCategories: { create: ticketCategories.map((category) => ({ name: category.name, quantity: category.quantity, position: category.position })) },
        },
        select: { id: true },
      });
      revalidatePath("/dashboard", "layout");
      redirect(`/dashboard/events/${copy.id}`);
    } catch (error) {
      // redirect() works by throwing; let it through.
      if (error instanceof Error && "digest" in error && String((error as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")) throw error;
      const isSlugCollision = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
      if (!isSlugCollision) {
        console.error("Duplicating event failed", error);
        return { ok: false, message: "Could not duplicate the event. Please try again." };
      }
    }
  }
  return { ok: false, message: "Could not create a unique link for the copy. Please try again." };
}
