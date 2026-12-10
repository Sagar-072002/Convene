import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { updateEventAction } from "@/modules/events/actions";
import { EventForm } from "@/modules/events/components/event-form";
import { getOwnedEvent } from "@/modules/events/queries";

export const metadata: Metadata = { title: "Edit event | Convene" };

export default async function EditEventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const { eventId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) notFound();

  if (event.status === "CANCELLED" || event.status === "TAKEN_DOWN") {
    return <p className="rounded-xl bg-white p-5 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200">This event is {event.status === "CANCELLED" ? "cancelled" : "taken down"} and can no longer be edited.</p>;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h2 className="text-xl font-semibold text-slate-900">Edit event details</h2>
      <p className="text-sm text-slate-600">The public link stays the same when you change the name.</p>
      <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <EventForm
          action={updateEventAction.bind(null, event.id)}
          submitLabel="Save changes"
          defaults={{
            name: event.name,
            description: event.description,
            category: event.category,
            date: event.date.toISOString().slice(0, 10),
            startTime: event.startTime,
            endTime: event.endTime,
            mode: event.mode,
            venue: event.venue ?? "",
            organizerName: event.organizerName,
            contactEmail: event.contactEmail,
            contactPhone: event.contactPhone ?? "",
            bannerUrl: event.bannerUrl,
            logoUrl: event.logoUrl,
          }}
        />
      </div>
    </div>
  );
}
