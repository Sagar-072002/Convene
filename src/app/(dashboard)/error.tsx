"use client";

import { RefreshCw, WifiOff } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded-2xl border border-red-200/70 bg-white p-12 text-center shadow-sm">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-500" aria-hidden="true">
        <WifiOff className="size-7" />
      </span>
      <h1 className="text-xl font-semibold text-stone-900">We could not load this page</h1>
      <p className="text-sm text-stone-500">There was a problem reaching the server. Check your connection and try again.</p>
      <Button type="button" onClick={reset} className="mt-2" leftIcon={<RefreshCw className="size-4" />}>
        Try again
      </Button>
    </div>
  );
}
