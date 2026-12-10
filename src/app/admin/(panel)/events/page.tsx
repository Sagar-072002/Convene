import type { Metadata } from "next";
import Link from "next/link";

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
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Events</h1>
      <SearchForm action="/admin/events" defaultValue={search} placeholder="Search by event or organization" />

      {events.length === 0 ? (
        <EmptyState message={search ? "No events match your search." : "No events have been created yet."} />
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Event</th>
                <th scope="col" className="hidden px-4 py-3 md:table-cell">Date</th>
                <th scope="col" className="px-4 py-3 text-right">Registrations</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((event) => {
                const isPublic = PUBLIC_STATUSES.includes(event.status) && event.organization.isActive;
                return (
                  <tr key={event.id}>
                    <td className="px-4 py-3">
                      {isPublic ? (
                        <Link href={`/event/${event.slug}`} target="_blank" className="font-medium text-indigo-700 hover:underline">
                          {event.name}
                        </Link>
                      ) : (
                        <p className="font-medium text-slate-900">{event.name}</p>
                      )}
                      <p className="text-xs text-slate-500">
                        {event.organization.name}
                        {!event.organization.isActive && " (deactivated)"}
                      </p>
                    </td>
                    <td className="hidden px-4 py-3 text-slate-700 md:table-cell">{formatDate(event.date)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-700">{event.registrationCount}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={event.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {event.status === "TAKEN_DOWN" ? (
                        <AdminActionButton label="Restore" action={restoreEventAction.bind(null, event.id)} confirmMessage="Restore this event to draft? Its organizer will be able to publish it again." />
                      ) : (
                        <AdminActionButton
                          label="Take down"
                          tone="danger"
                          confirmMessage={`Take down "${event.name}"? It goes offline immediately and the organizer cannot republish it.`}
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
      )}
    </div>
  );
}
