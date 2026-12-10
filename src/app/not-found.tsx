import { Compass } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-gradient-to-b from-indigo-50 to-slate-50 px-4 text-center">
      <Logo />
      <span className="mt-4 flex size-16 items-center justify-center rounded-2xl bg-white text-indigo-500 shadow-sm ring-1 ring-slate-200" aria-hidden="true">
        <Compass className="size-8" />
      </span>
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">404</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Page not found</h1>
        <p className="mx-auto mt-2 max-w-md text-slate-600">The page you are looking for does not exist or has moved.</p>
      </div>
      <Link href="/" className={buttonClasses({ size: "lg" })}>
        Go to Convene
      </Link>
    </main>
  );
}
