"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { buttonClasses } from "@/components/ui/button";
import { INPUT_BASE } from "@/components/ui/input-styles";
import { LiveSearchInput } from "@/components/ui/live-search-input";
import { cn } from "@/lib/cn";

interface ParticipantFiltersFormProps {
  eventId: string;
  categories: { id: string; name: string }[];
}

const FIELD = cn(INPUT_BASE, "h-10 border-stone-300");

/** Filters apply as soon as they change: the text search after a short pause, the rest immediately. */
export function ParticipantFiltersForm({ eventId, categories }: ParticipantFiltersFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const basePath = `/dashboard/events/${eventId}/participants`;

  const category = searchParams.get("category") ?? "";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const hasFilters = Boolean(searchParams.get("q") || category || from || to);

  // Date inputs are edited freely, then applied once a complete date is entered or cleared.
  const [fromValue, setFromValue] = useState(from);
  const [toValue, setToValue] = useState(to);
  const synced = useRef({ from, to });
  useEffect(() => {
    if (synced.current.from !== from) setFromValue(from);
    if (synced.current.to !== to) setToValue(to);
    synced.current = { from, to };
  }, [from, to]);

  function update(name: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(name, value);
    else params.delete(name);
    params.delete("page");
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <span className="mb-1 block text-xs font-medium text-stone-600">Search</span>
          <LiveSearchInput placeholder="Name, email or phone" />
        </div>
        <div>
          <label htmlFor="category" className="mb-1 block text-xs font-medium text-stone-600">
            Ticket category
          </label>
          <select id="category" value={category} onChange={(event) => update("category", event.target.value)} className={FIELD}>
            <option value="">All categories</option>
            {categories.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="from" className="mb-1 block text-xs font-medium text-stone-600">
            Registered from
          </label>
          <input
            id="from"
            type="date"
            value={fromValue}
            onChange={(event) => {
              setFromValue(event.target.value);
              if (event.target.value.length === 10 || event.target.value === "") update("from", event.target.value);
            }}
            className={FIELD}
          />
        </div>
        <div>
          <label htmlFor="to" className="mb-1 block text-xs font-medium text-stone-600">
            Registered to
          </label>
          <input
            id="to"
            type="date"
            value={toValue}
            onChange={(event) => {
              setToValue(event.target.value);
              if (event.target.value.length === 10 || event.target.value === "") update("to", event.target.value);
            }}
            className={FIELD}
          />
        </div>
      </div>
      <div className="mt-3 flex h-8 items-center gap-3">
        {hasFilters && (
          <Link href={basePath} className={buttonClasses({ variant: "ghost", size: "sm" })}>
            Clear all filters
          </Link>
        )}
        {isPending && (
          <span className="flex items-center gap-2 text-xs text-stone-500" role="status">
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            Updating results
          </span>
        )}
      </div>
    </div>
  );
}
