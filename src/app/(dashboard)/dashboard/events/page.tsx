import { CalendarPlus, Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { INPUT_BASE } from "@/components/ui/input-styles";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { cn } from "@/lib/cn";
import { EventCard } from "@/modules/dashboard/components/event-card";
import { getEventCards, getEventStatusCounts } from "@/modules/dashboard/queries";

export const metadata: Metadata = { title: "Events | Convene" };

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "PUBLISHED", label: "Published" },
  { value: "DRAFT", label: "Drafts" },
  { value: "CLOSED", label: "Closed" },
  { value: "CANCELLED", label: "Cancelled" },
] as const;

type StatusFilter = "PUBLISHED" | "DRAFT" | "CLOSED" | "CANCELLED";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function EventsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const params = await searchParams;
  const rawStatus = first(params.status);
  const status = STATUS_TABS.some((tab) => tab.value === rawStatus && tab.value !== "") ? (rawStatus as StatusFilter) : undefined;
  const search = first(params.q)?.trim().slice(0, 100) || undefined;

  const [events, counts] = await Promise.all([getEventCards(organization.id, { status, search }), getEventStatusCounts(organization.id)]);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  const tabHref = (value: string) => {
    const query = new URLSearchParams();
    if (value) query.set("status", value);
    if (search) query.set("q", search);
    const text = query.toString();
    return text ? `/dashboard/events?${text}` : "/dashboard/events";
  };

  return (
    <div>
      <PageHeader
        title="Events"
        description="Create, publish and manage all of your events."
        actions={
          <Link href="/dashboard/events/new" className={buttonClasses()}>
            <Plus className="size-4" aria-hidden="true" />
            Create event
          </Link>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Filter by status" className="-mx-1 flex gap-1 overflow-x-auto px-1">
          {STATUS_TABS.map((tab) => {
            const active = (status ?? "") === tab.value;
            const count = tab.value === "" ? total : counts[tab.value as StatusFilter];
            return (
              <Link
                key={tab.label}
                href={tabHref(tab.value)}
                aria-current={active ? "page" : undefined}
                className={cn("flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors", active ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100")}
              >
                {tab.label}
                <span className={cn("rounded-full px-1.5 text-[11px] font-semibold", active ? "bg-white/20 text-white" : "bg-stone-100 text-stone-500")}>{count}</span>
              </Link>
            );
          })}
        </nav>

        <form method="get" action="/dashboard/events" className="relative w-full sm:w-64">
          {status && <input type="hidden" name="status" value={status} />}
          <label htmlFor="event-search" className="sr-only">
            Search events
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" aria-hidden="true" />
          <input id="event-search" name="q" defaultValue={search} maxLength={100} placeholder="Search events" className={cn(INPUT_BASE, "h-9 border-stone-300 pl-9")} />
        </form>
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon={CalendarPlus}
          title={total === 0 ? "No events yet" : "No events match"}
          message={total === 0 ? "Create your first event to publish a landing page and start collecting registrations." : "Try a different status or search term."}
          action={
            total === 0 ? (
              <Link href="/dashboard/events/new" className={buttonClasses({ size: "sm" })}>
                Create event
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
