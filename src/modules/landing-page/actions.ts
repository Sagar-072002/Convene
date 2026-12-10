"use server";

import { revalidatePath } from "next/cache";

import { getCurrentOrganization } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { saveImageFromForm, storage, UploadError } from "@/lib/storage";
import { landingPageConfigSchema } from "@/lib/validations/landing-page";
import { getOwnedEvent } from "@/modules/events/queries";
import { collectUploadedImageUrls } from "./defaults";

export type SaveLandingPageResult = { ok: true } | { ok: false; message: string };
export type UploadImageResult = { ok: true; url: string } | { ok: false; message: string };

async function requireOwnedEvent(eventId: string) {
  const organization = await getCurrentOrganization();
  if (!organization) return null;
  return getOwnedEvent(eventId, organization.id);
}

export async function saveLandingPageAction(eventId: string, config: unknown): Promise<SaveLandingPageResult> {
  const event = await requireOwnedEvent(eventId);
  if (!event) return { ok: false, message: "Event not found." };

  const parsed = landingPageConfigSchema.safeParse(config);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, message: `${issue.path.join(" > ") || "Page"}: ${issue.message}` };
  }

  // Image links must point at files our own storage holds, never at someone else's server.
  if (!collectUploadedImageUrls(parsed.data).every((url) => storage.owns(url))) {
    return { ok: false, message: "One of the images is not valid. Please upload it again." };
  }

  const { template, hero, theme, sections } = parsed.data;
  await prisma.landingPage.upsert({
    where: { eventId },
    create: { eventId, template, hero, theme, sections },
    update: { template, hero, theme, sections },
  });

  revalidatePath(`/dashboard/events/${eventId}/landing-page`);
  revalidatePath(`/dashboard/events/${eventId}/preview`);
  revalidatePath(`/event/${event.slug}`);
  return { ok: true };
}

export async function uploadLandingImageAction(eventId: string, formData: FormData): Promise<UploadImageResult> {
  const event = await requireOwnedEvent(eventId);
  if (!event) return { ok: false, message: "Event not found." };

  try {
    const url = await saveImageFromForm(formData.get("image"), "banner");
    return url ? { ok: true, url } : { ok: false, message: "Choose an image to upload." };
  } catch (error) {
    if (error instanceof UploadError) return { ok: false, message: error.message };
    throw error;
  }
}
