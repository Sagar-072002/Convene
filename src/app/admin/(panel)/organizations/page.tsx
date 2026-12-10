import { Building2 } from "lucide-react";
import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format";
import { setOrganizationActiveAction } from "@/modules/admin/actions";
import { AdminActionButton } from "@/modules/admin/components/admin-action-button";
import { SearchForm } from "@/modules/admin/components/search-form";
import { getOrganizationsForAdmin } from "@/modules/admin/queries";

export const metadata: Metadata = { title: "Organizations | Convene Admin", robots: { index: false } };

export default async function AdminOrganizationsPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const search = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100) || undefined;
  const organizations = await getOrganizationsForAdmin(search);

  return (
    <div>
      <PageHeader title="Organizations" description="Every organization that has signed up. Deactivating one logs it out and takes its public events offline." actions={<SearchForm action="/admin/organizations" defaultValue={search} placeholder="Search by name or email" />} />

      {organizations.length === 0 ? (
        <EmptyState icon={Building2} message={search ? "No organizations match your search." : "No organizations have signed up yet."} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-stone-200 bg-stone-50/80 text-left text-xs font-semibold uppercase tracking-wide text-stone-500">
                <tr>
                  <th scope="col" className="px-4 py-3">Organization</th>
                  <th scope="col" className="hidden px-4 py-3 md:table-cell">Joined</th>
                  <th scope="col" className="px-4 py-3 text-right">Events</th>
                  <th scope="col" className="px-4 py-3 text-right">Registrations</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {organizations.map((organization) => (
                  <tr key={organization.id} className="transition-colors hover:bg-stone-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={organization.name} />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-stone-900">{organization.name}</p>
                          <p className="truncate text-xs text-stone-500">{organization.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-stone-600 md:table-cell">{formatDate(organization.createdAt)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-stone-700">{organization.eventCount}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-stone-700">{organization.registrationCount}</td>
                    <td className="px-4 py-3">
                      <Badge tone={organization.isActive ? "success" : "danger"} dot>
                        {organization.isActive ? "Active" : "Deactivated"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <AdminActionButton
                        label={organization.isActive ? "Deactivate" : "Activate"}
                        tone={organization.isActive ? "danger" : "default"}
                        confirmTitle="Deactivate organization?"
                        confirmMessage={organization.isActive ? `${organization.name} will be logged out and all of its public event pages go offline until you activate it again.` : undefined}
                        successMessage={organization.isActive ? "Organization deactivated." : "Organization activated."}
                        action={setOrganizationActiveAction.bind(null, organization.id, !organization.isActive)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
