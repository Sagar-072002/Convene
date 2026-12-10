import Link from "next/link";

import { Button } from "@/components/ui/button";
import { adminLogoutAction } from "@/modules/auth/actions";

const NAV_LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/organizations", label: "Organizations" },
  { href: "/admin/events", label: "Events" },
] as const;

export function AdminHeader({ adminName }: { adminName: string }) {
  return (
    <header className="border-b border-slate-800 bg-slate-900 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link href="/admin" className="text-lg font-bold tracking-tight">
            Convene <span className="text-sm font-medium text-indigo-300">Admin</span>
          </Link>
          <nav aria-label="Admin" className="flex gap-3 text-sm font-medium text-slate-300 sm:gap-4">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-300 md:inline">{adminName}</span>
          <form action={adminLogoutAction}>
            <Button type="submit" variant="secondary">
              Log out
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
