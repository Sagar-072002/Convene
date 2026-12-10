"use client";

import { TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { INPUT_BASE } from "@/components/ui/input-styles";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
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
  const toast = useToast();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();
  const [confirmationName, setConfirmationName] = useState("");

  function cancelEvent() {
    if (!window.confirm("Cancel this event? It will be hidden from the public and cannot be published again.")) return;
    setError(undefined);
    startTransition(async () => {
      const result = await changeEventStatusAction(eventId, "CANCELLED");
      if (result.ok) {
        toast.success("Event cancelled.");
        router.refresh();
      } else {
        setError(result.message);
      }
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
    <section className="min-w-0 rounded-2xl border border-red-200 bg-white shadow-sm">
      <div className="flex items-center gap-2.5 border-b border-red-100 px-5 py-4">
        <TriangleAlert className="size-4 text-red-600" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-red-700">Danger zone</h2>
      </div>
      <div className="space-y-5 p-5">
        <Alert message={error} />

        {!isCancelled && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-900">Cancel this event</p>
              <p className="text-xs text-slate-500">Hides it from the public. Registrations are kept. This cannot be undone.</p>
            </div>
            <Button type="button" variant="danger-outline" isLoading={isPending} onClick={cancelEvent}>
              Cancel event
            </Button>
          </div>
        )}

        <div className={cn("space-y-3", !isCancelled && "border-t border-slate-100 pt-5")}>
          <div>
            <p className="text-sm font-medium text-slate-900">Delete this event</p>
            <p className="text-xs text-slate-500">
              Permanently removes the event
              {registrationCount > 0 ? ` and its ${registrationCount} registration${registrationCount === 1 ? "" : "s"}` : ""}, along with its page, form and tickets.
            </p>
          </div>
          <div>
            <label htmlFor="delete-confirmation" className="mb-1.5 block text-xs font-medium text-slate-600">
              Type <span className="font-semibold text-slate-900">{eventName}</span> to confirm
            </label>
            <div className="flex flex-wrap gap-2">
              <input id="delete-confirmation" value={confirmationName} onChange={(event) => setConfirmationName(event.target.value)} className={cn(INPUT_BASE, "h-10 min-w-0 flex-1 border-slate-300 focus:border-red-500 focus:ring-red-500/15")} />
              <Button type="button" variant="danger" disabled={isPending || confirmationName !== eventName} onClick={deleteEvent}>
                Delete event
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
