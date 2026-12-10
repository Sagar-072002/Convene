import { CalendarX2 } from "lucide-react";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";

export default function EventNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm ring-1 ring-slate-200" aria-hidden="true">
        <CalendarX2 className="size-8" />
      </span>
      <h1 className="text-2xl font-semibold text-slate-900">Event not found</h1>
      <p className="max-w-md text-sm text-slate-600">This event does not exist, has not been published yet, or is no longer available.</p>
      <Link href="/" className={buttonClasses()}>
        Go to Convene
      </Link>
    </main>
  );
}
