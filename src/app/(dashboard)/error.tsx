"use client";

import { useEffect } from "react";

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl bg-white p-10 text-center shadow-sm ring-1 ring-red-200">
      <h1 className="text-xl font-semibold text-slate-900">We could not load this page</h1>
      <p className="max-w-md text-sm text-slate-600">There was a problem reaching the server. Check your connection and try again.</p>
      <button type="button" onClick={reset} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
        Try again
      </button>
    </div>
  );
}
