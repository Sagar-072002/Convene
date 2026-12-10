import { ArrowRight, CircleCheck } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/cn";
import type { AttentionItem } from "../attention";

export function AttentionList({ items }: { items: AttentionItem[] }) {
  if (items.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-lg bg-brand-50 p-4 text-sm text-brand-900">
        <CircleCheck className="size-5 shrink-0 text-brand-600" aria-hidden="true" />
        All clear. Nothing needs your attention right now.
      </div>
    );
  }

  return (
    <ul className="-my-1 divide-y divide-stone-100">
      {items.slice(0, 5).map((item) => (
        <li key={item.key} className="flex items-start gap-3 py-3">
          <span className={cn("mt-1 h-8 w-1 shrink-0 rounded-full", item.tone === "warning" ? "bg-accent-400" : "bg-brand-500")} aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-stone-800">{item.message}</p>
            <Link href={item.href} className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800">
              {item.cta}
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
