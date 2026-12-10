"use client";

import { LayoutDashboard, ListChecks, Palette, ScanLine, Settings2, Ticket, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";

const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "", label: "Overview", icon: LayoutDashboard },
  { href: "/participants", label: "Participants", icon: Users },
  { href: "/check-in", label: "Check-in", icon: ScanLine },
  { href: "/landing-page", label: "Landing page", icon: Palette },
  { href: "/form", label: "Registration form", icon: ListChecks },
  { href: "/tickets", label: "Tickets", icon: Ticket },
  { href: "/edit", label: "Details", icon: Settings2 },
];

export function EventNav({ eventId }: { eventId: string }) {
  const pathname = usePathname();
  const base = `/dashboard/events/${eventId}`;

  return (
    <nav aria-label="Event sections" className="-mx-4 mb-6 overflow-x-auto border-b border-stone-200 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <ul className="flex min-w-max gap-1">
        {NAV_ITEMS.map((item) => {
          const href = `${base}${item.href}`;
          const active = item.href === "" ? pathname === base : pathname.startsWith(href);
          return (
            <li key={item.label}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors",
                  active ? "border-brand-600 text-brand-800" : "border-transparent text-stone-500 hover:border-stone-300 hover:text-stone-900",
                )}
              >
                <item.icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
