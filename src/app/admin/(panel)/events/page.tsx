import { CalendarDays, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/lib/format";
import { restoreEventAction, takeDownEventAction } from "@/modules/admin/actions";
import { AdminActionButton } from "@/modules/admin/components/admin-action-button";
import { SearchForm } from "@/modules/admin/components/search-form";
import { getEventsForAdmin } from "@/modules/admin/queries";
import { PUBLIC_STATUSES } from "@/modules/publishing/status";

export const metadata: Metadata = { title: "Events | Convene Admin", robots: { index: false } };

export default async function AdminEventsPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const search = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100) || undefined;
  const events = await getEventsForAdmin(search);

  return (
    <div>
      <PageHeader title="Events" description="All events on the platform. Take down anything reported or inappropriate." actions={<SearchForm action="/admin/events" defaultValue={search} placeholder="Search by event or organization" />} />

      {events.length === 0 ? (
        <EmptyState icon={CalendarDays} message={search ? "No events match your search." : "No events have been created yet."} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-stone-200 bg-stone-50/80 text-left text-xs font-semibold uppercase tracking-wide text-stone-500">
                <tr>
                  <th scope="col" className="px-4 py-3">Event</th>
                  <th scope="col" className="hidden px-4 py-3 md:table-cell">Date</th>
                  <th scope="col" className="px-4 py-3 text-right">Registrations</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {events.map((event) => {
                  const isPublic = PUBLIC_STATUSES.includes(event.status) && event.organization.isActive;
                  return (
                    <tr key={event.id} className="transition-colors hover:bg-stone-50/70">
                      <td className="px-4 py-3">
                        {isPublic ? (
                          <Link href={`/event/${event.slug}`} target="_blank" className="inline-flex items-center gap-1.5 font-medium text-brand-700 hover:underline">
                            {event.name}
                            <ExternalLink className="size-3.5" aria-hidden="true" />
                          </Link>
                        ) : (
                          <p className="font-medium text-stone-900">{event.name}</p>
                        )}
                        <p className="text-xs text-stone-500">
                          {event.organization.name}
                          {!event.organization.isActive && " (deactivated)"}
                        </p>
                      </td>
                      <td className="hidden px-4 py-3 text-stone-600 md:table-cell">{formatDate(event.date)}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-stone-700">{event.registrationCount}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={event.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        {event.status === "TAKEN_DOWN" ? (
                          <AdminActionButton label="Restore" successMessage="Event restored to draft." action={restoreEventAction.bind(null, event.id)} confirmTitle="Restore event?"
                            confirmMessage="The event goes back to draft. Its organizer can review it and publish it again." />
                        ) : (
                          <AdminActionButton
                            label="Take down"
                            tone="danger"
                            successMessage="Event taken down."
                            confirmTitle="Take down event?"
                            confirmMessage={`"${event.name}" goes offline immediately and its organizer cannot publish it again. Only an admin can restore it.`}
                            action={takeDownEventAction.bind(null, event.id)}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
