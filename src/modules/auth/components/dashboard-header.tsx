import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { logoutAction } from "../actions";

interface DashboardHeaderProps {
  organizationName: string;
  logoUrl: string | null;
}

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/events", label: "Events" },
] as const;

export function DashboardHeader({ organizationName, logoUrl }: DashboardHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link href="/dashboard" className="text-lg font-bold tracking-tight text-indigo-600">
            Convene
          </Link>
          <nav aria-label="Main" className="flex gap-3 text-sm font-medium text-slate-600 sm:gap-4">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-slate-900">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {logoUrl && (
            <Image
              src={logoUrl}
              alt={`${organizationName} logo`}
              width={32}
              height={32}
              unoptimized
              className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-200"
            />
          )}
          <span className="hidden max-w-40 truncate text-sm text-slate-600 md:inline">{organizationName}</span>
          <form action={logoutAction}>
            <Button type="submit" variant="secondary">
              Log out
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
