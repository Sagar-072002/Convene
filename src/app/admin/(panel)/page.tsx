import { Building2, CalendarDays, Radio, ShieldAlert, UserCheck, Users } from "lucide-react";
import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { getPlatformStats } from "@/modules/admin/queries";

export const metadata: Metadata = { title: "Admin overview | Convene", robots: { index: false } };

export default async function AdminOverviewPage() {
  const stats = await getPlatformStats();

  return (
    <div>
      <PageHeader title="Platform overview" description="Activity across every organization on Convene." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Organizations" value={stats.organizations} icon={Building2} tone="indigo" hint="Registered accounts" />
        <StatCard label="Active organizations" value={stats.activeOrganizations} icon={UserCheck} tone="emerald" hint="Able to log in" />
        <StatCard label="Total events" value={stats.events} icon={CalendarDays} tone="sky" hint="In every status" />
        <StatCard label="Published events" value={stats.publishedEvents} icon={Radio} tone="emerald" hint="Currently live" />
        <StatCard label="Taken-down events" value={stats.takenDownEvents} icon={ShieldAlert} tone="rose" hint="Removed by an admin" />
        <StatCard label="Registrations" value={stats.registrations} icon={Users} tone="amber" hint="Across the whole platform" />
      </div>
    </div>
  );
}
