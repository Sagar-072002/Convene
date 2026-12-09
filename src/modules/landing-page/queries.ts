import "server-only";

import type { Event } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { landingPageConfigSchema, type LandingPageConfig } from "@/lib/validations/landing-page";
import { createDefaultLandingPage } from "./defaults";

/**
 * Returns the event's landing page config, creating the default page on first use.
 * Stored JSON that no longer matches the schema falls back to the default instead of crashing the page.
 */
export async function getOrCreateLandingPage(event: Event): Promise<LandingPageConfig> {
  const existing = await prisma.landingPage.findUnique({ where: { eventId: event.id } });

  if (existing) {
    const parsed = landingPageConfigSchema.safeParse({
      template: existing.template,
      hero: existing.hero,
      theme: existing.theme,
      sections: existing.sections,
    });
    if (parsed.success) return parsed.data;
  }

  const defaults = createDefaultLandingPage(event);
  await prisma.landingPage.upsert({
    where: { eventId: event.id },
    create: { eventId: event.id, ...defaults },
    update: { ...defaults },
  });
  return defaults;
}
