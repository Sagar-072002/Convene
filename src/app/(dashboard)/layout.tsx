import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { ADMIN_ROUTES, AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { logoutAction } from "@/modules/auth/actions";
import { getEventsForSearch } from "@/modules/dashboard/queries";

const STATUS_LABELS = { DRAFT: "Draft", PUBLISHED: "Published", CLOSED: "Closed", CANCELLED: "Cancelled", TAKEN_DOWN: "Taken down" } as const;

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);
  if (organization.role === "ADMIN") redirect(ADMIN_ROUTES.home);

  const events = await getEventsForSearch(organization.id);
  const searchItems = events.map((event) => ({ label: event.name, href: `/dashboard/events/${event.id}`, group: "Events", hint: STATUS_LABELS[event.status] }));

  return (
    <AppShell variant="organizer" user={{ name: organization.name, email: organization.email }} logoutAction={logoutAction} searchItems={searchItems}>
      {children}
    </AppShell>
  );
}
