import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/format";
import type { RecentRegistration } from "../types";

export function RecentRegistrations({ registrations }: { registrations: RecentRegistration[] }) {
  if (registrations.length === 0) return <EmptyState message="No registrations yet." />;

  return (
    <ul className="divide-y divide-slate-100">
      {registrations.map((registration) => (
        <li key={registration.id} className="flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900">{registration.fullName}</p>
            <p className="truncate text-xs text-slate-500">
              {registration.eventName} · {registration.ticketCategoryName}
            </p>
          </div>
          <span className="shrink-0 text-xs text-slate-500">{formatDateTime(registration.createdAt)}</span>
        </li>
      ))}
    </ul>
  );
}
