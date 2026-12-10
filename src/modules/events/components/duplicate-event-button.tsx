"use client";

import { Copy } from "lucide-react";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { duplicateEventAction } from "../actions";

export function DuplicateEventButton({ eventId }: { eventId: string }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [isPending, startTransition] = useTransition();

  async function duplicate() {
    const confirmed = await confirm({
      title: "Duplicate this event?",
      message: "A new draft is created with the same details, landing page, registration form and ticket categories. Registrations and uploaded images are not copied.",
      confirmLabel: "Create copy",
    });
    if (!confirmed) return;
    startTransition(async () => {
      // On success the server redirects to the new event; a returned value is always a failure.
      const result = await duplicateEventAction(eventId);
      if (result) toast.error(result.message);
    });
  }

  return (
    <Button type="button" variant="secondary" isLoading={isPending} onClick={duplicate} leftIcon={<Copy className="size-4" />}>
      Duplicate
    </Button>
  );
}
