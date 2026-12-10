import { CalendarDays, Plus, Radio, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { buttonClasses } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { StatCard } from "@/components/ui/stat-card";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { EventList } from "@/modules/dashboard/components/event-list";
import { RecentRegistrations } from "@/modules/dashboard/components/recent-registrations";
import { getDashboardStats, getPastEvents, getRecentRegistrations, getUpcomingEvents } from "@/modules/dashboard/queries";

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
    <div>
      <PageHeader
        title={`Welcome back, ${organization.name}`}
        description="Here is what is happening across your events."
        actions={
          <Link href="/dashboard/events/new" className={buttonClasses({ className: "lg:hidden" })}>
            <Plus className="size-4" aria-hidden="true" />
            Create event
          </Link>
        }
      />

      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total events" value={stats.totalEvents} icon={CalendarDays} tone="indigo" hint="All events you have created" />
          <StatCard label="Active events" value={stats.activeEvents} icon={Radio} tone="emerald" hint="Published and still upcoming" />
          <StatCard label="Total registrations" value={stats.totalRegistrations} icon={Users} tone="sky" hint="Across every event" />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard
            title="Upcoming events"
            description="Your next events, soonest first"
            action={
              <Link href="/dashboard/events" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                View all
              </Link>
            }
          >
            <EventList events={upcomingEvents} emptyMessage="No upcoming events yet. Create one to start collecting registrations." emptyAction />
          </SectionCard>
          <SectionCard title="Past events" description="Recently finished">
            <EventList events={pastEvents} emptyMessage="Events that have finished will show up here." />
          </SectionCard>
        </div>

        <SectionCard title="Recent registrations" description="The latest people to sign up across all your events">
          <RecentRegistrations registrations={recentRegistrations} />
        </SectionCard>
      </div>
    </div>
  );
}
