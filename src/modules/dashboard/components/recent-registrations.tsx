import { Users } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatRelativeTime } from "@/lib/format";
import type { RecentRegistration } from "../types";

export function RecentRegistrations({ registrations }: { registrations: RecentRegistration[] }) {
  if (registrations.length === 0) {
    return <EmptyState icon={Users} message="Registrations will appear here as soon as people sign up for your events." />;
  }

  return (
    <ul className="-my-1 divide-y divide-stone-100">
      {registrations.map((registration) => (
        <li key={registration.id} className="flex items-center gap-3 py-3">
          <Avatar name={registration.fullName} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-stone-900">{registration.fullName}</p>
            <p className="truncate text-xs text-stone-500">{registration.eventName}</p>
          </div>
          <Badge tone="brand" className="hidden sm:inline-flex">
            {registration.ticketCategoryName}
          </Badge>
          <time dateTime={registration.createdAt.toISOString()} className="w-24 shrink-0 text-right text-xs text-stone-500">
            {formatRelativeTime(registration.createdAt)}
          </time>
        </li>
      ))}
    </ul>
  );
}
