import { CalendarDays, Globe, Mail, MapPin, Phone, Tag, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";

import { SectionCard } from "@/components/ui/section-card";
import { env } from "@/config/env";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { DangerZone } from "@/modules/events/components/danger-zone";
import { CategoryBreakdown, EventStatCards } from "@/modules/events/components/event-stats-panel";
import { RegistrationsChart } from "@/modules/events/components/registrations-chart";
import { getOwnedEvent } from "@/modules/events/queries";
import { getEventStats, getRegistrationsPerDay } from "@/modules/events/stats";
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

  const details = [
    { icon: Tag, label: "Category", value: event.category },
    { icon: CalendarDays, label: "Date and time", value: `${formatDate(event.date)} · ${event.startTime} - ${event.endTime}` },
    { icon: event.mode === "ONLINE" ? Globe : MapPin, label: event.mode === "ONLINE" ? "Online" : "Venue", value: event.venue ?? (event.mode === "ONLINE" ? "Online event" : "Not set") },
    { icon: UserRound, label: "Organizer", value: event.organizerName },
    { icon: Mail, label: "Contact email", value: event.contactEmail },
    { icon: Phone, label: "Contact phone", value: event.contactPhone ?? "Not set" },
  ];

  return (
    <div className="space-y-6">
      <EventStatCards stats={stats} />

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          <SectionCard title="Registrations over time" description="New registrations per day">
            <RegistrationsChart data={dailyCounts} />
          </SectionCard>
          <CategoryBreakdown stats={stats} />
        </div>
        <PublishControls eventId={event.id} status={event.status} publicUrl={publicUrl} hasTicketCategories={categoryCount > 0} />
      </div>

      <SectionCard title="Event details" description="What visitors see on your page">
        <div className="space-y-5">
          {(event.bannerUrl || event.logoUrl) && (
            <div className="flex items-center gap-4">
              {event.bannerUrl && <Image src={event.bannerUrl} alt={`${event.name} banner`} width={600} height={200} unoptimized className="h-24 w-48 rounded-xl object-cover ring-1 ring-stone-200" />}
              {event.logoUrl && <Image src={event.logoUrl} alt={`${event.name} logo`} width={64} height={64} unoptimized className="size-16 rounded-xl object-cover ring-1 ring-stone-200" />}
            </div>
          )}
          <p className="max-w-3xl whitespace-pre-line text-sm leading-relaxed text-stone-700">{event.description}</p>
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {details.map((detail) => (
              <div key={detail.label} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-500" aria-hidden="true">
                  <detail.icon className="size-4" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-stone-500">{detail.label}</dt>
                  <dd className="mt-0.5 break-words text-sm font-medium text-stone-900">{detail.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </SectionCard>

      <DangerZone eventId={event.id} eventName={event.name} isCancelled={event.status === "CANCELLED"} registrationCount={stats.totalRegistrations} />
    </div>
  );
}
