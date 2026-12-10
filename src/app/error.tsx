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
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[var(--background)] px-4 text-center">
      <Logo />
      <TriangleAlert className="mt-4 size-10 text-red-500" aria-hidden="true" />
      <div>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-900">Something went wrong</h1>
        <p className="mx-auto mt-2 max-w-md text-stone-600">An unexpected error occurred. Please try again. If it keeps happening, come back in a few minutes.</p>
        {error.digest && <p className="mt-3 text-xs text-stone-400">Reference: {error.digest}</p>}
      </div>
      <Button type="button" size="lg" onClick={reset} leftIcon={<RefreshCw className="size-4" />}>
        Try again
      </Button>
    </main>
  );
}
