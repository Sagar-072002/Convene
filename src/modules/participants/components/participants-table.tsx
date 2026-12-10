import Link from "next/link";

import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/format";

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
    return <EmptyState message={hasFilters ? "No participants match these filters." : "No one has registered yet."} />;
  }

  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3">Name</th>
            <th scope="col" className="px-4 py-3">Email</th>
            <th scope="col" className="hidden px-4 py-3 md:table-cell">Phone</th>
            <th scope="col" className="px-4 py-3">Ticket</th>
            <th scope="col" className="hidden px-4 py-3 lg:table-cell">Registered</th>
            <th scope="col" className="px-4 py-3">ID</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {participants.map((participant) => (
            <tr key={participant.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-medium text-slate-900">
                <Link href={`/dashboard/events/${eventId}/participants/${participant.id}`} className="text-indigo-700 hover:underline">
                  {participant.fullName}
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-700">{participant.email}</td>
              <td className="hidden px-4 py-3 text-slate-700 md:table-cell">{participant.phone ?? "-"}</td>
              <td className="px-4 py-3 text-slate-700">{participant.ticketCategory.name}</td>
              <td className="hidden px-4 py-3 text-slate-700 lg:table-cell">{formatDateTime(participant.createdAt)}</td>
              <td className="px-4 py-3 font-mono text-xs text-slate-600">{participant.registrationCode}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
