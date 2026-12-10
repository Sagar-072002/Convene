import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";

interface PaginationProps {
  page: number;
  pageCount: number;
  /** Builds the URL for a page number, keeping the active filters. */
  hrefForPage: (page: number) => string;
}

export function Pagination({ page, pageCount, hrefForPage }: PaginationProps) {
  if (pageCount <= 1) return null;
  const disabled = cn(buttonClasses({ variant: "secondary", size: "sm" }), "pointer-events-none opacity-50");

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between">
      {page > 1 ? (
        <Link href={hrefForPage(page - 1)} className={buttonClasses({ variant: "secondary", size: "sm" })}>
          <ChevronLeft className="size-4" aria-hidden="true" />
          Previous
        </Link>
      ) : (
        <span className={disabled} aria-disabled="true">
          <ChevronLeft className="size-4" aria-hidden="true" />
          Previous
        </span>
      )}
      <span className="text-sm text-slate-600">
        Page <span className="font-semibold text-slate-900">{page}</span> of {pageCount}
      </span>
      {page < pageCount ? (
        <Link href={hrefForPage(page + 1)} className={buttonClasses({ variant: "secondary", size: "sm" })}>
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span className={disabled} aria-disabled="true">
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
