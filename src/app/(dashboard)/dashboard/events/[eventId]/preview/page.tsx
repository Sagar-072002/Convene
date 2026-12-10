import { ArrowLeft, Eye } from "lucide-react";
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
    <div className="-mx-4 -my-8 sm:-mx-6 lg:-mx-8">
      <div className="sticky top-16 z-10 flex items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
        <span className="flex items-center gap-2">
          <Eye className="size-4 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">Preview.</strong> This is your saved page. Visitors see it once the event is published.
          </span>
        </span>
        <Link href={`/dashboard/events/${event.id}/landing-page`} className="inline-flex shrink-0 items-center gap-1.5 font-semibold underline-offset-2 hover:underline">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to editor
        </Link>
      </div>
      <LandingPageRenderer
        event={event}
        config={config}
        registrationSlot={<p className="rounded-xl border border-dashed border-current p-6 text-center text-sm opacity-70">The registration form and ticket categories appear here on the published page.</p>}
      />
    </div>
  );
}
