import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SectionCard } from "@/components/ui/section-card";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { EventList } from "@/modules/dashboard/components/event-list";
import { getAllEvents } from "@/modules/dashboard/queries";

export const metadata: Metadata = { title: "Events | Convene" };

export default async function EventsPage() {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const events = await getAllEvents(organization.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">All events</h1>
        <Link href="/dashboard/events/new" className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
          + Create event
        </Link>
      </div>
      <SectionCard title={`${events.length} ${events.length === 1 ? "event" : "events"}`}>
        <EventList events={events} emptyMessage="You have not created any events yet." />
      </SectionCard>
    </div>
  );
}
