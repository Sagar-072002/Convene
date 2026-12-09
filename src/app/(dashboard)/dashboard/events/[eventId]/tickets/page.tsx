import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { getOwnedEvent } from "@/modules/events/queries";
import { TicketsEditor } from "@/modules/tickets/components/tickets-editor";
import { getOrCreateCategoryCounts } from "@/modules/tickets/queries";

export const metadata: Metadata = { title: "Tickets | Convene" };

export default async function TicketsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const { eventId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) notFound();

  const categories = await getOrCreateCategoryCounts(event.id);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Tickets &amp; capacity</h1>
      <p className="text-sm text-slate-600">All registrations are free. Categories decide who can register and how many seats each has.</p>
      <TicketsEditor
        eventId={event.id}
        initialCategories={categories}
        initialSettings={{
          maxRegistrations: event.maxRegistrations,
          registrationStart: event.registrationStart?.toISOString() ?? null,
          registrationEnd: event.registrationEnd?.toISOString() ?? null,
        }}
      />
    </div>
  );
}
