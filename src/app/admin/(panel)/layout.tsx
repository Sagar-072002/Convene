import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { ADMIN_ROUTES } from "@/lib/auth/constants";
import { getCurrentAdmin } from "@/lib/auth/session";
import { AdminHeader } from "@/modules/admin/components/admin-header";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  // The middleware already checks the cookie; this re-checks the account in the database.
  const admin = await getCurrentAdmin();
  if (!admin) redirect(ADMIN_ROUTES.login);

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminHeader adminName={admin.name} />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
