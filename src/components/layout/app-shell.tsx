"use client";

import { Building2, CalendarDays, LayoutDashboard, Menu, Plus, Settings, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { buttonClasses } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/cn";
import { CommandPalette, type PaletteItem } from "./command-palette";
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

const NAVIGATION: Record<ShellVariant, { items: NavItem[]; cta?: { href: string; label: string }; badge?: string; settingsHref?: string }> = {
  organizer: {
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { href: "/dashboard/events", label: "Events", icon: CalendarDays },
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ],
    cta: { href: "/dashboard/events/new", label: "New event" },
    settingsHref: "/dashboard/settings",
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
  /** Items for the Ctrl+K quick switcher. */
  searchItems?: PaletteItem[];
  children: ReactNode;
}

function isActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function AppShell({ variant, user, logoutAction, searchItems = [], children }: AppShellProps) {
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

  const paletteItems: PaletteItem[] = [...config.items.map((item) => ({ label: item.label, href: item.href, group: "Pages" })), ...searchItems];

  const sidebar = (
    <div className={cn("flex h-full flex-col", dark ? "bg-brand-950 text-brand-100" : "bg-white")}>
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Link href={config.items[0].href} aria-label="Convene home" className="rounded">
          <Logo light={dark} />
        </Link>
        {config.badge && <span className="rounded bg-accent-400 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-950">{config.badge}</span>}
      </div>

      {config.cta && (
        <div className="px-4 pb-3 pt-1">
          <Link href={config.cta.href} className={buttonClasses({ className: "w-full" })}>
            <Plus className="size-4" aria-hidden="true" />
            {config.cta.label}
          </Link>
        </div>
      )}

      <nav aria-label="Main" className="flex-1 space-y-0.5 px-3 py-2">
        <p className={cn("px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider", dark ? "text-brand-300/70" : "text-stone-400")}>Workspace</p>
        {config.items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                dark ? (active ? "bg-white/10 text-white" : "text-brand-100/80 hover:bg-white/5 hover:text-white") : active ? "bg-brand-50 text-brand-800" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
              )}
            >
              {active && <span className={cn("absolute inset-y-1.5 left-0 w-0.5 rounded-full", dark ? "bg-accent-400" : "bg-brand-600")} aria-hidden="true" />}
              <item.icon className={cn("size-[18px] shrink-0", active ? (dark ? "text-accent-300" : "text-brand-600") : dark ? "text-brand-300/70" : "text-stone-400")} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className={cn("flex items-center gap-3 border-t px-4 py-3", dark ? "border-white/10" : "border-stone-200")}>
        <Avatar name={user.name} />
        <div className="min-w-0">
          <p className={cn("truncate text-sm font-medium", dark ? "text-white" : "text-stone-900")}>{user.name}</p>
          <p className={cn("truncate text-xs", dark ? "text-brand-300/80" : "text-stone-500")}>{user.email}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden w-60 border-r lg:block", dark ? "border-brand-900" : "border-stone-200")}>{sidebar}</aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 animate-fade-in bg-stone-900/50" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-slide-up shadow-2xl">
            {sidebar}
            <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close menu" className={cn("absolute right-3 top-4 rounded-md p-1.5", dark ? "text-brand-200 hover:bg-white/10" : "text-stone-500 hover:bg-stone-100")}>
              <X className="size-5" />
            </button>
          </div>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Open menu" className="rounded-lg p-2 text-stone-600 hover:bg-stone-200/60 lg:hidden">
              <Menu className="size-5" />
            </button>
            <Link href={config.items[0].href} className="lg:hidden" aria-label="Convene home">
              <Logo />
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <CommandPalette items={paletteItems} />
            <UserMenu name={user.name} email={user.email} logoutAction={logoutAction} settingsHref={config.settingsHref} />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl animate-fade-in px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
