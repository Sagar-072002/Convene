import type { Metadata } from "next";

import { createEventAction } from "@/modules/events/actions";
import { EventForm } from "@/modules/events/components/event-form";

export const metadata: Metadata = { title: "Create event | Convene" };

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Create a new event</h1>
      <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <EventForm action={createEventAction} submitLabel="Create event" />
      </div>
    </div>
  );
}
