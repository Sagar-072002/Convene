"use client";

import { Copy } from "lucide-react";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { duplicateEventAction } from "../actions";

export function DuplicateEventButton({ eventId }: { eventId: string }) {
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  function duplicate() {
    if (!window.confirm("Create a draft copy of this event? Registrations and uploaded images are not copied.")) return;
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
