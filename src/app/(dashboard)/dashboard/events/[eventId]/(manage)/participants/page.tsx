import { Download } from "lucide-react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { buttonClasses } from "@/components/ui/button";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { parseParticipantFilters } from "@/lib/validations/participant-filters";
import { getOwnedEvent } from "@/modules/events/queries";
import { Pagination } from "@/modules/participants/components/pagination";
import { ParticipantFiltersForm } from "@/modules/participants/components/participant-filters-form";
import { ParticipantsTable } from "@/modules/participants/components/participants-table";
import { getParticipantPage } from "@/modules/participants/queries";
import { getCategoryCounts } from "@/modules/tickets/queries";

export const metadata: Metadata = { title: "Participants | Convene" };

interface ParticipantsPageProps {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ParticipantsPage({ params, searchParams }: ParticipantsPageProps) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const { eventId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) notFound();

  const filters = parseParticipantFilters(await searchParams);
  const [{ total, participants, pageCount }, categories] = await Promise.all([getParticipantPage(event.id, filters), getCategoryCounts(event.id)]);

  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.category) query.set("category", filters.category);
  if (filters.from) query.set("from", filters.from);
  if (filters.to) query.set("to", filters.to);
  const filterQuery = query.toString();
  const basePath = `/dashboard/events/${event.id}/participants`;
  const hrefForPage = (page: number) => {
    const withPage = new URLSearchParams(query);
    if (page > 1) withPage.set("page", String(page));
    const text = withPage.toString();
    return text ? `${basePath}?${text}` : basePath;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Participants</h2>
          <p className="text-sm text-stone-500">
            {total} {total === 1 ? "person" : "people"}
            {filterQuery ? " match your filters" : " registered"}
          </p>
        </div>
        <a href={`${basePath}/export${filterQuery ? `?${filterQuery}` : ""}`} className={buttonClasses({ variant: "secondary" })}>
          <Download className="size-4" aria-hidden="true" />
          Export CSV
        </a>
      </div>
      <ParticipantFiltersForm eventId={event.id} filters={filters} categories={categories.map(({ id, name }) => ({ id, name }))} />
      <ParticipantsTable eventId={event.id} participants={participants} hasFilters={Boolean(filterQuery)} />
      <Pagination page={Math.min(filters.page, pageCount)} pageCount={pageCount} hrefForPage={hrefForPage} />
    </div>
  );
}
