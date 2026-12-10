"use client";

import { TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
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
  const confirm = useConfirm();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();

  async function cancelEvent() {
    const confirmed = await confirm({
      title: "Cancel this event?",
      message: "It will be hidden from the public and can no longer be published or edited. Existing registrations are kept. This cannot be undone.",
      confirmLabel: "Cancel event",
      cancelLabel: "Keep event",
      tone: "danger",
    });
    if (!confirmed) return;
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

  async function deleteEvent() {
    const registrations = registrationCount > 0 ? ` and its ${registrationCount} registration${registrationCount === 1 ? "" : "s"}` : "";
    const confirmed = await confirm({
      title: "Delete this event permanently?",
      message: `This removes the event${registrations}, along with its landing page, registration form and tickets. This cannot be undone.`,
      confirmLabel: "Delete event",
      tone: "danger",
      requireText: eventName,
    });
    if (!confirmed) return;
    setError(undefined);
    startTransition(async () => {
      // On success the server redirects to the dashboard; a returned value is always a failure.
      const result = await deleteEventAction(eventId, eventName);
      if (result) setError(result.message);
    });
  }

  return (
    <section className="min-w-0 rounded-xl border border-red-200 bg-white">
      <div className="flex items-center gap-2.5 border-b border-red-100 px-5 py-4">
        <TriangleAlert className="size-4 text-red-600" aria-hidden="true" />
        <h2 className="text-[15px] font-semibold text-red-700">Danger zone</h2>
      </div>
      <div className="p-5">
        <Alert message={error} className="mb-4" />

        {!isCancelled && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-stone-900">Cancel this event</p>
              <p className="text-[13px] text-stone-600">Hides it from the public. Registrations are kept. This cannot be undone.</p>
            </div>
            <Button type="button" variant="danger-outline" isLoading={isPending} onClick={cancelEvent}>
              Cancel event
            </Button>
          </div>
        )}

        <div className={cn("flex flex-wrap items-center justify-between gap-3", !isCancelled && "mt-5 border-t border-stone-200 pt-5")}>
          <div>
            <p className="text-sm font-medium text-stone-900">Delete this event</p>
            <p className="text-[13px] text-stone-600">Permanently removes the event, its registrations, page, form and tickets.</p>
          </div>
          <Button type="button" variant="danger" isLoading={isPending} onClick={deleteEvent}>
            Delete event
          </Button>
        </div>
      </div>
    </section>
  );
}
