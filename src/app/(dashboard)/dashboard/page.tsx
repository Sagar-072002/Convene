import type { Metadata } from "next";

import { getCurrentOrganization } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Dashboard | Convene" };

export default async function DashboardPage() {
  const organization = await getCurrentOrganization();

  return (
    <section>
      <h1 className="text-2xl font-semibold text-slate-900">Welcome, {organization?.name}</h1>
      <p className="mt-2 text-sm text-slate-600">Your events and registrations will appear here.</p>
    </section>
  );
}
