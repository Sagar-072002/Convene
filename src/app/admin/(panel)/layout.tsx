import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { ADMIN_ROUTES } from "@/lib/auth/constants";
import { getCurrentAdmin } from "@/lib/auth/session";
import { adminLogoutAction } from "@/modules/auth/actions";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  // The middleware already checks the cookie; this re-checks the account in the database.
  const admin = await getCurrentAdmin();
  if (!admin) redirect(ADMIN_ROUTES.login);

  return (
    <AppShell variant="admin" user={{ name: admin.name, email: admin.email }} logoutAction={adminLogoutAction}>
      {children}
    </AppShell>
  );
}
