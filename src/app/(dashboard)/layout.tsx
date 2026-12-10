import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { ADMIN_ROUTES, AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { logoutAction } from "@/modules/auth/actions";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);
  if (organization.role === "ADMIN") redirect(ADMIN_ROUTES.home);

  return (
    <AppShell variant="organizer" user={{ name: organization.name, email: organization.email }} logoutAction={logoutAction}>
      {children}
    </AppShell>
  );
}
