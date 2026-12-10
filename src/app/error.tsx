"use client";

import { useEffect } from "react";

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
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
      <h1 className="text-xl font-semibold text-slate-900">Something went wrong</h1>
      <p className="max-w-md text-sm text-slate-600">An unexpected error occurred. Please try again. If it keeps happening, come back in a few minutes.</p>
      {error.digest && <p className="text-xs text-slate-400">Reference: {error.digest}</p>}
      <button type="button" onClick={reset} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
        Try again
      </button>
    </main>
  );
}
