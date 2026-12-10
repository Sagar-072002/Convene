"use client";

import { Building2, CalendarDays, LayoutDashboard, Menu, Plus, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { Logo } from "./logo";
import { UserMenu } from "./user-menu";

type ShellVariant = "organizer" | "admin";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Match only the exact path (for "Overview" style links that prefix other routes). */
  exact?: boolean;
}

const NAVIGATION: Record<ShellVariant, { items: NavItem[]; cta?: { href: string; label: string }; badge?: string }> = {
  organizer: {
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { href: "/dashboard/events", label: "Events", icon: CalendarDays },
    ],
    cta: { href: "/dashboard/events/new", label: "Create event" },
  },
  admin: {
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
      { href: "/admin/organizations", label: "Organizations", icon: Building2 },
      { href: "/admin/events", label: "Events", icon: CalendarDays },
    ],
    badge: "Admin",
  },
};

interface AppShellProps {
  variant: ShellVariant;
  user: { name: string; email: string };
  logoutAction: () => Promise<void>;
  children: ReactNode;
}

function isActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  // "Events" stays highlighted on its sub-pages, but not on the create form's sibling routes.
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function AppShell({ variant, user, logoutAction, children }: AppShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const config = NAVIGATION[variant];
  const dark = variant === "admin";

  // Close the mobile drawer whenever the route changes, and lock page scroll while it is open.
  useEffect(() => setDrawerOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const sidebar = (
    <div className={cn("flex h-full flex-col", dark ? "bg-slate-900 text-slate-300" : "bg-white")}>
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Link href={config.items[0].href} aria-label="Convene home" className="rounded-lg">
          <Logo light={dark} />
        </Link>
        {config.badge && <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">{config.badge}</span>}
      </div>

      {config.cta && (
        <div className="px-4 pb-2 pt-1">
          <Link href={config.cta.href} className={buttonClasses({ className: "w-full" })}>
            <Plus className="size-4" aria-hidden="true" />
            {config.cta.label}
          </Link>
        </div>
      )}

      <nav aria-label="Main" className="flex-1 space-y-1 px-3 py-3">
        <p className={cn("px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider", dark ? "text-slate-500" : "text-slate-400")}>Menu</p>
        {config.items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                dark
                  ? active ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
                  : active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              )}
            >
              <item.icon className={cn("size-[18px] shrink-0", active ? (dark ? "text-indigo-300" : "text-indigo-600") : dark ? "text-slate-500 group-hover:text-slate-300" : "text-slate-400 group-hover:text-slate-600")} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className={cn("px-5 py-4 text-xs", dark ? "border-t border-white/10 text-slate-500" : "border-t border-slate-100 text-slate-400")}>
        Convene · Free event registration
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden w-64 border-r lg:block", dark ? "border-slate-800" : "border-slate-200")}>{sidebar}</aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 animate-fade-in bg-slate-900/50" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-slide-up shadow-2xl">
            {sidebar}
            <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close menu" className={cn("absolute right-3 top-4 rounded-lg p-1.5", dark ? "text-slate-400 hover:bg-white/10" : "text-slate-500 hover:bg-slate-100")}>
              <X className="size-5" />
            </button>
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Open menu" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden">
              <Menu className="size-5" />
            </button>
            <Link href={config.items[0].href} className="lg:hidden" aria-label="Convene home">
              <Logo />
            </Link>
          </div>
          <UserMenu name={user.name} email={user.email} logoutAction={logoutAction} />
        </header>

        <main className="mx-auto w-full max-w-7xl animate-fade-in px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
