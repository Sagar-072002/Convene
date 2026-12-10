import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { createEventAction } from "@/modules/events/actions";
import { EventForm } from "@/modules/events/components/event-form";

export const metadata: Metadata = { title: "Create event | Convene" };

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Create a new event"
        description="Start with the basics. You will build the landing page, form and tickets next."
        breadcrumbs={[{ label: "Events", href: "/dashboard/events" }, { label: "New event" }]}
      />
      <EventForm action={createEventAction} submitLabel="Create event" />
    </div>
  );
}
