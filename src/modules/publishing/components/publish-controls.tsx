"use client";

import { Check, CircleAlert, Copy, ExternalLink, Rocket } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/ui/toast";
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

function ChecklistItem({ done, label, href, linkLabel }: { done: boolean; label: string; href?: string; linkLabel?: string }) {
  return (
    <li className="flex items-center gap-3 text-sm">
      <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-full", done ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600")} aria-hidden="true">
        {done ? <Check className="size-3.5" /> : <CircleAlert className="size-3.5" />}
      </span>
      <span className={done ? "text-stone-700" : "font-medium text-stone-900"}>{label}</span>
      {!done && href && (
        <Link href={href} className="ml-auto text-xs font-semibold text-brand-600 hover:text-brand-700">
          {linkLabel}
        </Link>
      )}
    </li>
  );
}

export function PublishControls({ eventId, status, publicUrl, hasTicketCategories }: PublishControlsProps) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();
  const [copied, setCopied] = useState(false);

  async function change(target: OrganizerTargetStatus, successMessage: string, confirmation?: { title: string; message: string; confirmLabel: string }) {
    if (confirmation && !(await confirm({ ...confirmation, tone: "default" }))) return;
    setError(undefined);
    startTransition(async () => {
      const result = await changeEventStatusAction(eventId, target);
      if (result.ok) {
        toast.success(successMessage);
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      toast.success("Link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy the link. Select it and copy manually.");
    }
  }

  const isLive = status === "PUBLISHED" || status === "CLOSED";
  const isLocked = status === "CANCELLED" || status === "TAKEN_DOWN";

  return (
    <Card>
      <CardHeader
        title="Publishing"
        description={isLive ? (status === "PUBLISHED" ? "Your event is live and accepting registrations." : "Your page is visible, but registration is closed.") : "Publish to get a public link you can share."}
      />
      <div className="space-y-4 p-5">
        <Alert message={error} />

        {isLocked && <p className="text-sm text-stone-600">This event is {status === "CANCELLED" ? "cancelled" : "taken down"} and cannot be published.</p>}

        {status === "DRAFT" && (
          <>
            <ul className="space-y-2.5 rounded-xl bg-stone-50 p-4">
              <ChecklistItem done label="Event details added" />
              <ChecklistItem done={hasTicketCategories} label="At least one ticket category" href={`/dashboard/events/${eventId}/tickets`} linkLabel="Add tickets" />
            </ul>
            <Button type="button" isLoading={isPending} disabled={!hasTicketCategories} onClick={() => change("PUBLISHED", "Event published. Your page is now live.")} leftIcon={<Rocket className="size-4" />}>
              Publish event
            </Button>
          </>
        )}

        {isLive && (
          <>
            <div>
              <label htmlFor="public-link" className="mb-1.5 block text-xs font-medium text-stone-600">
                Public link
              </label>
              <input id="public-link" readOnly value={publicUrl} onFocus={(event) => event.currentTarget.select()} className="h-10 w-full rounded-lg border border-stone-300 bg-stone-50 px-3 text-sm text-stone-700" />
              <div className="mt-2 flex gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={copyLink} leftIcon={copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}>
                  {copied ? "Copied" : "Copy link"}
                </Button>
                <a href={publicUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "secondary", size: "sm" })}>
                  <ExternalLink className="size-4" aria-hidden="true" />
                  Open page
                </a>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-stone-100 pt-4">
              {status === "PUBLISHED" ? (
                <Button type="button" variant="secondary" isLoading={isPending} onClick={() => change("CLOSED", "Registrations closed.", { title: "Close registrations?", message: "Visitors will still see your page, but nobody will be able to register until you reopen registrations.", confirmLabel: "Close registrations" })}>
                  Close registrations
                </Button>
              ) : (
                <Button type="button" variant="secondary" isLoading={isPending} onClick={() => change("PUBLISHED", "Registrations reopened.")}>
                  Reopen registrations
                </Button>
              )}
              <Button type="button" variant="ghost" isLoading={isPending} onClick={() => change("DRAFT", "Event unpublished.", { title: "Unpublish this event?", message: "The public link stops working straight away. You can publish it again at any time.", confirmLabel: "Unpublish" })}>
                Unpublish
              </Button>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
