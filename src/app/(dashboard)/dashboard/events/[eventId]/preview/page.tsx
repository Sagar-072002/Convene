import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { getOwnedEvent } from "@/modules/events/queries";
import { LandingPageRenderer } from "@/modules/landing-page/components/renderer/landing-page-renderer";
import { getOrCreateLandingPage } from "@/modules/landing-page/queries";

export const metadata: Metadata = { title: "Preview | Convene", robots: { index: false } };

export default async function LandingPagePreviewPage({ params }: { params: Promise<{ eventId: string }> }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const { eventId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) notFound();

  const config = await getOrCreateLandingPage(event);
  return (
    <div className="-mx-4 -my-8">
      <div className="flex items-center justify-between bg-amber-100 px-4 py-2 text-sm text-amber-900">
        <span>Preview of your saved page. Visitors will see this once the event is published.</span>
        <Link href={`/dashboard/events/${event.id}/landing-page`} className="font-semibold underline">
          Back to editor
        </Link>
      </div>
      <LandingPageRenderer
        event={event}
        config={config}
        registrationSlot={
          <p className="rounded-xl border border-dashed border-current p-6 text-center text-sm opacity-70">
            The registration form and ticket categories appear here on the published page.
          </p>
        }
      />
    </div>
  );
}
