import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SectionCard } from "@/components/ui/section-card";
import { StatCard } from "@/components/ui/stat-card";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { EventList } from "@/modules/dashboard/components/event-list";
import { RecentRegistrations } from "@/modules/dashboard/components/recent-registrations";
import {
  getDashboardStats,
  getPastEvents,
  getRecentRegistrations,
  getUpcomingEvents,
} from "@/modules/dashboard/queries";

export const metadata: Metadata = { title: "Dashboard | Convene" };

export default async function DashboardPage() {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const [stats, upcomingEvents, pastEvents, recentRegistrations] = await Promise.all([
    getDashboardStats(organization.id),
    getUpcomingEvents(organization.id),
    getPastEvents(organization.id),
    getRecentRegistrations(organization.id),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Welcome, {organization.name}</h1>
        <Link
          href="/dashboard/events/new"
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          + Create event
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total events" value={stats.totalEvents} />
        <StatCard label="Active events" value={stats.activeEvents} />
        <StatCard label="Total registrations" value={stats.totalRegistrations} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Upcoming events">
          <EventList events={upcomingEvents} emptyMessage="No upcoming events. Create one to get started." />
        </SectionCard>
        <SectionCard title="Past events">
          <EventList events={pastEvents} emptyMessage="No past events yet." />
        </SectionCard>
      </div>

      <p className="text-sm">
        <Link href="/dashboard/events" className="font-semibold text-indigo-600 hover:underline">
          View all events →
        </Link>
      </p>

      <SectionCard title="Recent registrations">
        <RecentRegistrations registrations={recentRegistrations} />
      </SectionCard>
    </div>
  );
}
