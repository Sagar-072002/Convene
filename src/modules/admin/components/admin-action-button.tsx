"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import type { AdminActionResult } from "../actions";

interface AdminActionButtonProps {
  label: string;
  action: () => Promise<AdminActionResult>;
  confirmMessage?: string;
  tone?: "default" | "danger";
}

/** A small row action: confirms, runs a server action, refreshes the list and shows any error inline. */
export function AdminActionButton({ label, action, confirmMessage, tone = "default" }: AdminActionButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();

  function handleClick() {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    setError(undefined);
    startTransition(async () => {
      const result = await action();
      if (result.ok) router.refresh();
      else setError(result.message);
    });
  }

  const toneClasses = tone === "danger" ? "text-red-700 ring-red-200 hover:bg-red-50" : "text-slate-700 ring-slate-300 hover:bg-slate-50";
  return (
    <div>
      <button type="button" onClick={handleClick} disabled={isPending} className={`rounded-md bg-white px-3 py-1.5 text-xs font-semibold ring-1 disabled:opacity-50 ${toneClasses}`}>
        {isPending ? "Working..." : label}
      </button>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
