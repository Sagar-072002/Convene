"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { AdminActionResult } from "../actions";

interface AdminActionButtonProps {
  label: string;
  action: () => Promise<AdminActionResult>;
  confirmMessage?: string;
  successMessage?: string;
  tone?: "default" | "danger";
}

/** A small row action: confirms, runs a server action, refreshes the list and reports the result. */
export function AdminActionButton({ label, action, confirmMessage, successMessage, tone = "default" }: AdminActionButtonProps) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();

  function handleClick() {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    setError(undefined);
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        toast.success(successMessage ?? "Done.");
        router.refresh();
      } else {
        setError(result.message);
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="flex flex-col items-end">
      <Button type="button" size="sm" variant={tone === "danger" ? "danger-outline" : "secondary"} isLoading={isPending} onClick={handleClick}>
        {label}
      </Button>
      {error && (
        <p role="alert" className="sr-only">
          {error}
        </p>
      )}
    </div>
  );
}
