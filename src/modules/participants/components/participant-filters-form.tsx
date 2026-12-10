import { Search } from "lucide-react";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { INPUT_BASE } from "@/components/ui/input-styles";
import { cn } from "@/lib/cn";
import type { ParticipantFilters } from "@/lib/validations/participant-filters";

interface ParticipantFiltersFormProps {
  eventId: string;
  filters: ParticipantFilters;
  categories: { id: string; name: string }[];
}

const FIELD = cn(INPUT_BASE, "h-9 border-slate-300");

/** Plain GET form: filters live in the URL, so results are shareable and need no client JavaScript. */
export function ParticipantFiltersForm({ eventId, filters, categories }: ParticipantFiltersFormProps) {
  const basePath = `/dashboard/events/${eventId}/participants`;
  const hasFilters = Boolean(filters.q || filters.category || filters.from || filters.to);

  return (
    <form method="get" action={basePath} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <label htmlFor="q" className="mb-1 block text-xs font-medium text-slate-600">
            Search
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input id="q" name="q" defaultValue={filters.q} maxLength={100} placeholder="Name, email or phone" className={cn(FIELD, "pl-9")} />
          </div>
        </div>
        <div>
          <label htmlFor="category" className="mb-1 block text-xs font-medium text-slate-600">
            Ticket category
          </label>
          <select id="category" name="category" defaultValue={filters.category ?? ""} className={FIELD}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="from" className="mb-1 block text-xs font-medium text-slate-600">
            Registered from
          </label>
          <input id="from" name="from" type="date" defaultValue={filters.from} className={FIELD} />
        </div>
        <div>
          <label htmlFor="to" className="mb-1 block text-xs font-medium text-slate-600">
            Registered to
          </label>
          <input id="to" name="to" type="date" defaultValue={filters.to} className={FIELD} />
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button type="submit" className={buttonClasses({ size: "sm" })}>
          Apply filters
        </button>
        {hasFilters && (
          <Link href={basePath} className={buttonClasses({ variant: "ghost", size: "sm" })}>
            Clear all
          </Link>
        )}
      </div>
    </form>
  );
}
