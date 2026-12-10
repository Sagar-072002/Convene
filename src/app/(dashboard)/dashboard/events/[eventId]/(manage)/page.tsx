import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";

import { env } from "@/config/env";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { DangerZone } from "@/modules/events/components/danger-zone";
import { EventStatsPanel } from "@/modules/events/components/event-stats-panel";
import { getOwnedEvent } from "@/modules/events/queries";
import { getEventStats, getRegistrationsPerDay } from "@/modules/events/stats";
import { RegistrationsChart } from "@/modules/events/components/registrations-chart";
import { SectionCard } from "@/components/ui/section-card";
import { PublishControls } from "@/modules/publishing/components/publish-controls";

export const metadata: Metadata = { title: "Event overview | Convene" };

export default async function EventOverviewPage({ params }: { params: Promise<{ eventId: string }> }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const { eventId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) notFound();

  const [stats, categoryCount, dailyCounts] = await Promise.all([
    getEventStats(event),
    prisma.ticketCategory.count({ where: { eventId: event.id } }),
    getRegistrationsPerDay(event.id),
  ]);
  const publicUrl = `${env.NEXT_PUBLIC_APP_URL}/event/${event.slug}`;

  const details: [string, string][] = [
    ["Category", event.category],
    ["Date", formatDate(event.date)],
    ["Time", `${event.startTime} - ${event.endTime}`],
    ["Type", event.mode === "ONLINE" ? "Online" : "Offline"],
    ["Venue", event.venue ?? "-"],
    ["Organizer", event.organizerName],
    ["Contact email", event.contactEmail],
    ["Contact phone", event.contactPhone ?? "-"],
  ];

  return (
    <div className="space-y-6">
      <EventStatsPanel stats={stats} />
      <SectionCard title="Registrations over time">
        <RegistrationsChart data={dailyCounts} />
      </SectionCard>
      <PublishControls eventId={event.id} status={event.status} publicUrl={publicUrl} hasTicketCategories={categoryCount > 0} />

      {event.bannerUrl && (
        <Image src={event.bannerUrl} alt={`${event.name} banner`} width={1200} height={400} unoptimized className="h-40 w-full rounded-xl object-cover sm:h-56" />
      )}
      <div className="flex items-start gap-3">
        {event.logoUrl && <Image src={event.logoUrl} alt={`${event.name} logo`} width={48} height={48} unoptimized className="h-12 w-12 rounded-lg object-cover ring-1 ring-slate-200" />}
        <p className="whitespace-pre-line text-sm text-slate-700">{event.description}</p>
      </div>
      <dl className="grid gap-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
            <dd className="mt-1 text-sm text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>

      <DangerZone eventId={event.id} eventName={event.name} isCancelled={event.status === "CANCELLED"} registrationCount={stats.totalRegistrations} />
    </div>
  );
}
