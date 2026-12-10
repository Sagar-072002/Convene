import Link from "next/link";

interface PaginationProps {
  page: number;
  pageCount: number;
  /** Builds the URL for a page number, keeping the active filters. */
  hrefForPage: (page: number) => string;
}

export function Pagination({ page, pageCount, hrefForPage }: PaginationProps) {
  if (pageCount <= 1) return null;
  const linkClass = "rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50";
  const disabledClass = "rounded-lg px-3 py-2 text-sm text-slate-400 ring-1 ring-slate-200";

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between">
      {page > 1 ? <Link href={hrefForPage(page - 1)} className={linkClass}>Previous</Link> : <span className={disabledClass}>Previous</span>}
      <span className="text-sm text-slate-600">
        Page {page} of {pageCount}
      </span>
      {page < pageCount ? <Link href={hrefForPage(page + 1)} className={linkClass}>Next</Link> : <span className={disabledClass}>Next</span>}
    </nav>
  );
}
