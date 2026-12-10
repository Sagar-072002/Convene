"use client";

import { Loader2, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { cn } from "@/lib/cn";
import { INPUT_BASE } from "./input-styles";

interface LiveSearchInputProps {
  placeholder: string;
  /** Query-string parameter that holds the search text. */
  paramName?: string;
  className?: string;
}

const DEBOUNCE_MS = 300;

/**
 * Search box that filters as you type. It writes the text to the URL (after a short pause) and the
 * page re-renders on the server with the results, so the view stays shareable and works with back/forward.
 * Other query parameters, such as a status filter, are kept; pagination is reset.
 */
export function LiveSearchInput({ placeholder, paramName = "q", className }: LiveSearchInputProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlValue = searchParams.get(paramName) ?? "";
  const [value, setValue] = useState(urlValue);
  const [isPending, startTransition] = useTransition();
  const lastPushed = useRef(urlValue);

  // Follow the URL when it changes from outside (back button, clearing filters).
  useEffect(() => {
    if (urlValue !== lastPushed.current) {
      lastPushed.current = urlValue;
      setValue(urlValue);
    }
  }, [urlValue]);

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed === lastPushed.current) return;

    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) params.set(paramName, trimmed);
      else params.delete(paramName);
      params.delete("page");
      lastPushed.current = trimmed;
      const query = params.toString();
      startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, paramName, pathname, router, searchParams]);

  return (
    <div className={cn("relative w-full", className)} role="search">
      <label htmlFor={`live-search-${paramName}`} className="sr-only">
        {placeholder}
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" aria-hidden="true" />
      <input
        id={`live-search-${paramName}`}
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={100}
        placeholder={placeholder}
        autoComplete="off"
        className={cn(INPUT_BASE, "h-10 border-stone-300 pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden")}
      />
      {isPending ? (
        <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-stone-400" aria-hidden="true" />
      ) : (
        value && (
          <button type="button" onClick={() => setValue("")} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-stone-400 hover:text-stone-700">
            <X className="size-4" />
          </button>
        )
      )}
    </div>
  );
}
