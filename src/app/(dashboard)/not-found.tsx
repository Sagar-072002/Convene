import { SearchX } from "lucide-react";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";

export default function DashboardNotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-12 text-center shadow-sm">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400" aria-hidden="true">
        <SearchX className="size-7" />
      </span>
      <h1 className="text-xl font-semibold text-slate-900">Not found</h1>
      <p className="text-sm text-slate-500">This page does not exist, or it belongs to another organization.</p>
      <Link href="/dashboard" className={buttonClasses({ className: "mt-2" })}>
        Back to the dashboard
      </Link>
    </div>
  );
}
