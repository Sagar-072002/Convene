import type { Metadata } from "next";

import { StatCard } from "@/components/ui/stat-card";
import { getPlatformStats } from "@/modules/admin/queries";

export const metadata: Metadata = { title: "Admin overview | Convene", robots: { index: false } };

export default async function AdminOverviewPage() {
  const stats = await getPlatformStats();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Platform overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Organizations" value={stats.organizations} />
        <StatCard label="Active organizations" value={stats.activeOrganizations} />
        <StatCard label="Total events" value={stats.events} />
        <StatCard label="Published events" value={stats.publishedEvents} />
        <StatCard label="Taken-down events" value={stats.takenDownEvents} />
        <StatCard label="Registrations across the platform" value={stats.registrations} />
      </div>
    </div>
  );
}
