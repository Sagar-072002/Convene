import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { getOwnedEvent } from "@/modules/events/queries";
import { LandingPageEditor } from "@/modules/landing-page/components/editor/landing-page-editor";
import { getOrCreateLandingPage } from "@/modules/landing-page/queries";

export const metadata: Metadata = { title: "Landing page | Convene" };

export default async function LandingPageEditorPage({ params }: { params: Promise<{ eventId: string }> }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const { eventId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) notFound();

  const config = await getOrCreateLandingPage(event);
  return <LandingPageEditor eventId={event.id} event={event} initialConfig={config} />;
}
