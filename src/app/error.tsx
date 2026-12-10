"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";
import { useEffect } from "react";

import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/** Last-resort boundary: shows a friendly message instead of a stack trace and lets the user retry. */
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-gradient-to-b from-red-50/60 to-slate-50 px-4 text-center">
      <Logo />
      <span className="mt-4 flex size-16 items-center justify-center rounded-2xl bg-white text-red-500 shadow-sm ring-1 ring-red-100" aria-hidden="true">
        <TriangleAlert className="size-8" />
      </span>
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Something went wrong</h1>
        <p className="mx-auto mt-2 max-w-md text-slate-600">An unexpected error occurred. Please try again. If it keeps happening, come back in a few minutes.</p>
        {error.digest && <p className="mt-3 text-xs text-slate-400">Reference: {error.digest}</p>}
      </div>
      <Button type="button" size="lg" onClick={reset} leftIcon={<RefreshCw className="size-4" />}>
        Try again
      </Button>
    </main>
  );
}
