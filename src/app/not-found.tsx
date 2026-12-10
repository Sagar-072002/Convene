import { Compass } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[var(--background)] px-4 text-center">
      <Logo />
      <Compass className="mt-4 size-10 text-brand-600" aria-hidden="true" />
      <div>
        <p className="font-display text-7xl font-semibold leading-none text-brand-700">404</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-900">Page not found</h1>
        <p className="mx-auto mt-2 max-w-md text-stone-600">The page you are looking for does not exist or has moved.</p>
      </div>
      <Link href="/" className={buttonClasses({ size: "lg" })}>
        Go to Convene
      </Link>
    </main>
  );
}
