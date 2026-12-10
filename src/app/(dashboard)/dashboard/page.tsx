import { CalendarDays, Plus, Radio, ScanLine, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { buttonClasses } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { StatCard } from "@/components/ui/stat-card";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { AttentionList } from "@/modules/dashboard/components/attention-list";
import { EventList } from "@/modules/dashboard/components/event-list";
import { OnboardingChecklist } from "@/modules/dashboard/components/onboarding-checklist";
import { RecentRegistrations } from "@/modules/dashboard/components/recent-registrations";
import { TopEvents } from "@/modules/dashboard/components/top-events";
import {
  getAttentionItems,
  getDashboardStats,
  getEventCards,
  getOrganizationRegistrationsPerDay,
  getPastEvents,
  getRecentRegistrations,
  getUpcomingEvents,
} from "@/modules/dashboard/queries";
import { RegistrationsChart } from "@/modules/events/components/registrations-chart";

export const metadata: Metadata = { title: "Dashboard | Convene" };

const todayFormatter = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" });

export default async function DashboardPage() {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const [stats, upcomingEvents, pastEvents, recentRegistrations, daily, attention, cards] = await Promise.all([
    getDashboardStats(organization.id),
    getUpcomingEvents(organization.id),
    getPastEvents(organization.id),
    getRecentRegistrations(organization.id),
    getOrganizationRegistrationsPerDay(organization.id),
    getAttentionItems(organization.id),
    getEventCards(organization.id),
  ]);

  const checkInRate = stats.totalRegistrations > 0 ? Math.round((stats.checkedIn / stats.totalRegistrations) * 100) : 0;

  return (
    <div>
      <PageHeader
        eyebrow={todayFormatter.format(new Date())}
        title={organization.name}
        description="Registrations, check-ins and what needs your attention across your events."
        actions={
          <Link href="/dashboard/events/new" className={buttonClasses({ className: "lg:hidden" })}>
            <Plus className="size-4" aria-hidden="true" />
            New event
          </Link>
        }
      />

      {stats.totalEvents === 0 ? (
        <OnboardingChecklist />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Events" value={stats.totalEvents} icon={CalendarDays} hint="Across every status" />
            <StatCard label="Live now" value={stats.activeEvents} icon={Radio} hint="Published and upcoming" />
            <StatCard label="Registrations" value={stats.totalRegistrations} icon={Users} spark={daily.slice(-14).map((day) => day.count)} hint="Last 14 days trend" />
            <StatCard label="Check-in rate" value={checkInRate} percent icon={ScanLine} hint={`${stats.checkedIn} people checked in`} />
          </div>

          <div className="grid items-start gap-6 xl:grid-cols-[1fr_380px]">
            <div className="min-w-0 space-y-6">
              <SectionCard title="Registrations over time" description="New registrations across all of your events">
                <RegistrationsChart data={daily} />
              </SectionCard>
              <div className="grid gap-6 lg:grid-cols-2">
                <SectionCard title="Upcoming events" action={<Link href="/dashboard/events" className="text-xs font-semibold text-brand-700 hover:text-brand-800">View all</Link>}>
                  <EventList events={upcomingEvents} emptyMessage="No upcoming events. Create one to start collecting registrations." emptyAction />
                </SectionCard>
                <SectionCard title="Past events">
                  <EventList events={pastEvents} emptyMessage="Events that have finished will show up here." />
                </SectionCard>
              </div>
            </div>

            <div className="min-w-0 space-y-6">
              <SectionCard title="Needs attention" description={attention.length > 0 ? `${attention.length} ${attention.length === 1 ? "thing" : "things"} to look at` : undefined}>
                <AttentionList items={attention} />
              </SectionCard>
              <SectionCard title="Top events" description="Ranked by registrations">
                <TopEvents events={cards} />
              </SectionCard>
              <SectionCard title="Recent registrations">
                <RecentRegistrations registrations={recentRegistrations} />
              </SectionCard>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
