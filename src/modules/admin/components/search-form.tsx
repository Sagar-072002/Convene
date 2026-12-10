import { Search } from "lucide-react";

import { INPUT_BASE } from "@/components/ui/input-styles";
import { cn } from "@/lib/cn";

interface SearchFormProps {
  action: string;
  defaultValue?: string;
  placeholder: string;
}

/** Plain GET search box: the query lives in the URL. */
export function SearchForm({ action, defaultValue, placeholder }: SearchFormProps) {
  return (
    <form method="get" action={action} className="relative w-full sm:max-w-sm">
      <label htmlFor="admin-search" className="sr-only">
        Search
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" aria-hidden="true" />
      <input id="admin-search" name="q" defaultValue={defaultValue} maxLength={100} placeholder={placeholder} className={cn(INPUT_BASE, "h-10 border-stone-300 pl-9")} />
    </form>
  );
}
