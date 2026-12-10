"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { changeEventStatusAction } from "@/modules/publishing/actions";
import { deleteEventAction } from "../actions";

interface DangerZoneProps {
  eventId: string;
  eventName: string;
  isCancelled: boolean;
  registrationCount: number;
}

export function DangerZone({ eventId, eventName, isCancelled, registrationCount }: DangerZoneProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();
  const [confirmationName, setConfirmationName] = useState("");

  function cancelEvent() {
    if (!window.confirm("Cancel this event? It will be hidden from the public and cannot be published again.")) return;
    setError(undefined);
    startTransition(async () => {
      const result = await changeEventStatusAction(eventId, "CANCELLED");
      if (result.ok) router.refresh();
      else setError(result.message);
    });
  }

  function deleteEvent() {
    setError(undefined);
    startTransition(async () => {
      // On success the server redirects to the dashboard; a returned value is always a failure.
      const result = await deleteEventAction(eventId, confirmationName);
      if (result) setError(result.message);
    });
  }

  return (
    <section className="space-y-4 rounded-xl border border-red-200 bg-white p-5">
      <h2 className="text-base font-semibold text-red-700">Danger zone</h2>
      <Alert message={error} />

      {!isCancelled && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-700">Cancel the event: hides it from the public. Registrations are kept.</p>
          <Button type="button" variant="secondary" isLoading={isPending} onClick={cancelEvent}>
            Cancel event
          </Button>
        </div>
      )}

      <div className="space-y-2 border-t border-slate-100 pt-4">
        <p className="text-sm text-slate-700">
          Delete the event permanently
          {registrationCount > 0 ? `, including its ${registrationCount} registration${registrationCount === 1 ? "" : "s"}` : ""}. This cannot be undone.
        </p>
        <label htmlFor="delete-confirmation" className="block text-xs font-medium text-slate-600">
          Type <strong>{eventName}</strong> to confirm
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id="delete-confirmation"
            value={confirmationName}
            onChange={(event) => setConfirmationName(event.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-400"
          />
          <button
            type="button"
            disabled={isPending || confirmationName !== eventName}
            onClick={deleteEvent}
            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Delete event
          </button>
        </div>
      </div>
    </section>
  );
}
