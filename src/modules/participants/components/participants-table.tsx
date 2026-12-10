import { SearchX, Users } from "lucide-react";
import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime, formatRelativeTime } from "@/lib/format";

interface ParticipantRow {
  id: string;
  registrationCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  createdAt: Date;
  ticketCategory: { name: string };
}

interface ParticipantsTableProps {
  eventId: string;
  participants: ParticipantRow[];
  hasFilters: boolean;
}

export function ParticipantsTable({ eventId, participants, hasFilters }: ParticipantsTableProps) {
  if (participants.length === 0) {
    return hasFilters ? (
      <EmptyState icon={SearchX} title="No participants match" message="No participants match these filters. Try widening the date range or clearing the search." />
    ) : (
      <EmptyState icon={Users} title="No registrations yet" message="Once people register through your public page, they will appear here." />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3">Participant</th>
              <th scope="col" className="hidden px-4 py-3 md:table-cell">Phone</th>
              <th scope="col" className="px-4 py-3">Ticket</th>
              <th scope="col" className="hidden px-4 py-3 lg:table-cell">Registered</th>
              <th scope="col" className="hidden px-4 py-3 sm:table-cell">ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {participants.map((participant) => (
              <tr key={participant.id} className="transition-colors hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <Link href={`/dashboard/events/${eventId}/participants/${participant.id}`} className="group flex items-center gap-3">
                    <Avatar name={participant.fullName} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-slate-900 group-hover:text-indigo-700">{participant.fullName}</span>
                      <span className="block truncate text-xs text-slate-500">{participant.email}</span>
                    </span>
                  </Link>
                </td>
                <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{participant.phone ?? "—"}</td>
                <td className="px-4 py-3">
                  <Badge tone="brand">{participant.ticketCategory.name}</Badge>
                </td>
                <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">
                  <time dateTime={participant.createdAt.toISOString()} title={formatDateTime(participant.createdAt)}>
                    {formatRelativeTime(participant.createdAt)}
                  </time>
                </td>
                <td className="hidden px-4 py-3 font-mono text-xs text-slate-500 sm:table-cell">{participant.registrationCode}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
