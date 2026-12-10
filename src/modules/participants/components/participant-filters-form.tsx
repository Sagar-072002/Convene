import Link from "next/link";

import type { ParticipantFilters } from "@/lib/validations/participant-filters";

interface ParticipantFiltersFormProps {
  eventId: string;
  filters: ParticipantFilters;
  categories: { id: string; name: string }[];
}

const INPUT_CLASSES = "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500";

/** Plain GET form: filters live in the URL, so results are shareable and need no client JavaScript. */
export function ParticipantFiltersForm({ eventId, filters, categories }: ParticipantFiltersFormProps) {
  const basePath = `/dashboard/events/${eventId}/participants`;
  const hasFilters = Boolean(filters.q || filters.category || filters.from || filters.to);

  return (
    <form method="get" action={basePath} className="grid gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <label htmlFor="q" className="block text-xs font-medium text-slate-600">
          Search name, email or phone
        </label>
        <input id="q" name="q" defaultValue={filters.q} maxLength={100} className={INPUT_CLASSES} />
      </div>
      <div>
        <label htmlFor="category" className="block text-xs font-medium text-slate-600">
          Ticket category
        </label>
        <select id="category" name="category" defaultValue={filters.category ?? ""} className={INPUT_CLASSES}>
          <option value="">All</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="from" className="block text-xs font-medium text-slate-600">
          Registered from
        </label>
        <input id="from" name="from" type="date" defaultValue={filters.from} className={INPUT_CLASSES} />
      </div>
      <div>
        <label htmlFor="to" className="block text-xs font-medium text-slate-600">
          Registered to
        </label>
        <input id="to" name="to" type="date" defaultValue={filters.to} className={INPUT_CLASSES} />
      </div>
      <div className="flex gap-2 sm:col-span-2 lg:col-span-5">
        <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          Apply filters
        </button>
        {hasFilters && (
          <Link href={basePath} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">
            Clear
          </Link>
        )}
      </div>
    </form>
  );
}
