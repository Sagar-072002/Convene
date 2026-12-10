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
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-sm text-slate-600 shadow-sm">
        This event is {event.status === "CANCELLED" ? "cancelled" : "taken down"} and can no longer be edited.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Edit event details</h2>
        <p className="text-sm text-slate-500">The public link stays the same when you change the name.</p>
      </div>
      <div>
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
