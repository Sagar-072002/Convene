import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { StatusBadge } from "@/components/ui/status-badge";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { env } from "@/config/env";
import { prisma } from "@/lib/prisma";
import { getOwnedEvent } from "@/modules/events/queries";
import { PublishControls } from "@/modules/publishing/components/publish-controls";

export const metadata: Metadata = { title: "Event | Convene" };

interface EventPageProps {
  params: Promise<{ eventId: string }>;
}

export default async function EventPage({ params }: EventPageProps) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const { eventId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) notFound();

  const hasTicketCategories = (await prisma.ticketCategory.count({ where: { eventId: event.id } })) > 0;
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
    <article className="space-y-6">
      {event.bannerUrl && (
        <Image
          src={event.bannerUrl}
          alt={`${event.name} banner`}
          width={1200}
          height={400}
          unoptimized
          className="h-48 w-full rounded-xl object-cover sm:h-64"
        />
      )}
      <div className="flex flex-wrap items-center gap-3">
        {event.logoUrl && (
          <Image
            src={event.logoUrl}
            alt={`${event.name} logo`}
            width={48}
            height={48}
            unoptimized
            className="h-12 w-12 rounded-lg object-cover ring-1 ring-slate-200"
          />
        )}
        <h1 className="text-2xl font-semibold text-slate-900">{event.name}</h1>
        <StatusBadge status={event.status} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          href={`/dashboard/events/${event.id}/landing-page`}
          className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Edit landing page
        </Link>
        <Link
          href={`/dashboard/events/${event.id}/form`}
          className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
        >
          Registration form
        </Link>
        <Link
          href={`/dashboard/events/${event.id}/tickets`}
          className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
        >
          Tickets &amp; capacity
        </Link>
        <Link
          href={`/dashboard/events/${event.id}/preview`}
          target="_blank"
          className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
        >
          Preview
        </Link>
      </div>
      <PublishControls eventId={event.id} status={event.status} publicUrl={publicUrl} hasTicketCategories={hasTicketCategories} />
      <p className="whitespace-pre-line text-sm text-slate-700">{event.description}</p>
      <dl className="grid gap-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
            <dd className="mt-1 text-sm text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
