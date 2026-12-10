import type { Metadata } from "next";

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
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Organizations</h1>
      <SearchForm action="/admin/organizations" defaultValue={search} placeholder="Search by name or email" />

      {organizations.length === 0 ? (
        <EmptyState message={search ? "No organizations match your search." : "No organizations have signed up yet."} />
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Organization</th>
                <th scope="col" className="hidden px-4 py-3 md:table-cell">Joined</th>
                <th scope="col" className="px-4 py-3 text-right">Events</th>
                <th scope="col" className="px-4 py-3 text-right">Registrations</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {organizations.map((organization) => (
                <tr key={organization.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{organization.name}</p>
                    <p className="text-xs text-slate-500">{organization.email}</p>
                  </td>
                  <td className="hidden px-4 py-3 text-slate-700 md:table-cell">{formatDate(organization.createdAt)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">{organization.eventCount}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">{organization.registrationCount}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${organization.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {organization.isActive ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <AdminActionButton
                      label={organization.isActive ? "Deactivate" : "Activate"}
                      tone={organization.isActive ? "danger" : "default"}
                      confirmMessage={organization.isActive ? `Deactivate ${organization.name}? They will be logged out and their public events go offline.` : undefined}
                      action={setOrganizationActiveAction.bind(null, organization.id, !organization.isActive)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
