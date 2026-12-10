import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { buttonClasses } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { DuplicateEventButton } from "@/modules/events/components/duplicate-event-button";
import { EventNav } from "@/modules/events/components/event-nav";
import { getOwnedEvent } from "@/modules/events/queries";
import { PUBLIC_STATUSES } from "@/modules/publishing/status";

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

  const isLive = PUBLIC_STATUSES.includes(event.status);

  return (
    <div>
      <PageHeader
        title={event.name}
        badge={<StatusBadge status={event.status} />}
        breadcrumbs={[{ label: "Events", href: "/dashboard/events" }, { label: event.name }]}
        className="mb-4"
        actions={
          <>
            <DuplicateEventButton eventId={event.id} />
            <Link href={`/dashboard/events/${event.id}/preview`} target="_blank" className={buttonClasses({ variant: "secondary" })}>
              Preview page
            </Link>
            {isLive && (
              <Link href={`/event/${event.slug}`} target="_blank" className={buttonClasses()}>
                <ExternalLink className="size-4" aria-hidden="true" />
                View live page
              </Link>
            )}
          </>
        }
      />
      <EventNav eventId={event.id} />
      {children}
    </div>
  );
}
