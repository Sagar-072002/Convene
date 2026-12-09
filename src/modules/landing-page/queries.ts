import "server-only";

import type { Event } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { landingPageConfigSchema, type LandingPageConfig } from "@/lib/validations/landing-page";
import { createDefaultLandingPage } from "./defaults";

/** The stored config, or null when none exists or the stored JSON no longer matches the schema. */
async function findStoredConfig(eventId: string): Promise<LandingPageConfig | null> {
  const stored = await prisma.landingPage.findUnique({ where: { eventId } });
  if (!stored) return null;

  const parsed = landingPageConfigSchema.safeParse({
    template: stored.template,
    hero: stored.hero,
    theme: stored.theme,
    sections: stored.sections,
  });
  return parsed.success ? parsed.data : null;
}

/** Read-only: the saved page, or an unsaved default. Safe to call from public pages. */
export async function getLandingPageConfig(event: Event): Promise<LandingPageConfig> {
  return (await findStoredConfig(event.id)) ?? createDefaultLandingPage(event);
}

/**
 * Returns the event's landing page config, saving the default page on first use.
 * Stored JSON that no longer matches the schema falls back to the default instead of crashing the page.
 */
export async function getOrCreateLandingPage(event: Event): Promise<LandingPageConfig> {
  const stored = await findStoredConfig(event.id);
  if (stored) return stored;

  const defaults = createDefaultLandingPage(event);
  await prisma.landingPage.upsert({
    where: { eventId: event.id },
    create: { eventId: event.id, ...defaults },
    update: { ...defaults },
  });
  return defaults;
}
