"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { EventStatus } from "@prisma/client";
import { changeEventStatusAction } from "../actions";
import type { OrganizerTargetStatus } from "../status";

interface PublishControlsProps {
  eventId: string;
  status: EventStatus;
  /** Absolute public URL, shown once the event is live. */
  publicUrl: string;
  hasTicketCategories: boolean;
}

export function PublishControls({ eventId, status, publicUrl, hasTicketCategories }: PublishControlsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();
  const [copied, setCopied] = useState(false);

  function change(target: OrganizerTargetStatus, confirmMessage?: string) {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    setError(undefined);
    startTransition(async () => {
      const result = await changeEventStatusAction(eventId, target);
      if (result.ok) router.refresh();
      else setError(result.message);
    });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy the link. Select and copy it manually.");
    }
  }

  const isLive = status === "PUBLISHED" || status === "CLOSED";
  const isLocked = status === "CANCELLED" || status === "TAKEN_DOWN";

  return (
    <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-base font-semibold text-slate-900">Publishing</h2>
      <Alert message={error} />

      {isLocked && <p className="text-sm text-slate-600">This event is {status === "CANCELLED" ? "cancelled" : "taken down"} and cannot be published.</p>}

      {status === "DRAFT" && (
        <>
          {!hasTicketCategories && <p className="text-sm text-amber-700">Add at least one ticket category before you can publish.</p>}
          <Button type="button" isLoading={isPending} disabled={!hasTicketCategories} onClick={() => change("PUBLISHED")}>
            Publish event
          </Button>
        </>
      )}

      {isLive && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <input readOnly value={publicUrl} aria-label="Public link" className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm" onFocus={(event) => event.currentTarget.select()} />
            <Button type="button" variant="secondary" onClick={copyLink}>
              {copied ? "Copied" : "Copy link"}
            </Button>
            <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">
              Open
            </a>
          </div>
          <div className="flex flex-wrap gap-2">
            {status === "PUBLISHED" ? (
              <Button type="button" variant="secondary" isLoading={isPending} onClick={() => change("CLOSED", "Close registrations? Visitors will still see the page but cannot register.")}>
                Close registrations
              </Button>
            ) : (
              <Button type="button" variant="secondary" isLoading={isPending} onClick={() => change("PUBLISHED")}>
                Reopen registrations
              </Button>
            )}
            <Button type="button" variant="secondary" isLoading={isPending} onClick={() => change("DRAFT", "Unpublish this event? The public link will stop working.")}>
              Unpublish
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
