import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";

import { StatusBadge } from "@/components/ui/status-badge";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { EventNav } from "@/modules/events/components/event-nav";
import { getOwnedEvent } from "@/modules/events/queries";

interface ManageLayoutProps {
  children: ReactNode;
  params: Promise<{ eventId: string }>;
}

export default async function ManageEventLayout({ children, params }: ManageLayoutProps) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const { eventId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) notFound();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link href="/dashboard" className="text-sm font-medium text-indigo-600 hover:underline">
          ← All events
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-slate-900">{event.name}</h1>
          <StatusBadge status={event.status} />
        </div>
      </div>
      <EventNav eventId={event.id} />
      {children}
    </div>
  );
}
