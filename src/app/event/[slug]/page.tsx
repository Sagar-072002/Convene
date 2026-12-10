import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { env } from "@/config/env";
import { getFormFields } from "@/modules/form-builder/queries";
import { LandingPageRenderer, toLandingEventInfo } from "@/modules/landing-page/components/renderer/landing-page-renderer";
import { getLandingPageConfig } from "@/modules/landing-page/queries";
import { RegistrationSection } from "@/modules/public-event/components/registration-section";
import { getPublicEventBySlug } from "@/modules/public-event/queries";
import { getEventAvailability } from "@/modules/tickets/queries";

// Seat counts change with every registration, so this page is never cached.
export const dynamic = "force-dynamic";

interface PublicEventPageProps {
  params: Promise<{ slug: string }>;
}

const loadEvent = cache(getPublicEventBySlug);

export async function generateMetadata({ params }: PublicEventPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await loadEvent(slug);
  if (!event) return { title: "Event not found | Convene", robots: { index: false } };

  const description = event.description.slice(0, 160);
  return {
    title: `${event.name} | Convene`,
    description,
    openGraph: { title: event.name, description, images: event.bannerUrl ? [event.bannerUrl] : undefined },
  };
}

export default async function PublicEventPage({ params }: PublicEventPageProps) {
  const { slug } = await params;
  const event = await loadEvent(slug);
  if (!event) notFound();

  const [config, fields, availability] = await Promise.all([getLandingPageConfig(event), getFormFields(event.id), getEventAvailability(event)]);

  return (
    <LandingPageRenderer
      event={toLandingEventInfo(event)}
      extras={{ calendarHref: `/event/${event.slug}/calendar`, shareUrl: `${env.NEXT_PUBLIC_APP_URL}/event/${event.slug}` }}
      config={config}
      registrationSlot={<RegistrationSection eventSlug={event.slug} availability={availability} fields={fields} registrationEnd={event.registrationEnd} />}
    />
  );
}
