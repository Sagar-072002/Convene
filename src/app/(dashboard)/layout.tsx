import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { DashboardHeader } from "@/modules/auth/components/dashboard-header";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader organizationName={organization.name} logoUrl={organization.logoUrl} />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
