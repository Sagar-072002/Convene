import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

interface Crumb {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  /** Small line above the title, e.g. today's date. */
  eyebrow?: string;
  description?: string;
  breadcrumbs?: Crumb[];
  actions?: ReactNode;
  /** Shown next to the title, e.g. a status badge. */
  badge?: ReactNode;
  className?: string;
}

export function PageHeader({ title, eyebrow, description, breadcrumbs, actions, badge, className }: PageHeaderProps) {
  return (
    <div className={cn("mb-6 space-y-3", className)}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-stone-500">
            {breadcrumbs.map((crumb, index) => (
              <li key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                {index > 0 && <ChevronRight className="size-3 text-stone-300" aria-hidden="true" />}
                {crumb.href ? (
                  <Link href={crumb.href} className="rounded font-medium hover:text-stone-900">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="max-w-56 truncate font-medium text-stone-700">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-widest text-accent-600">{eyebrow}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-900">{title}</h1>
            {badge}
          </div>
          {description && <p className="max-w-2xl text-sm text-stone-500">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
