import { LiveSearchInput } from "@/components/ui/live-search-input";

/** Admin list search: filters while you type. */
export function SearchForm({ placeholder }: { placeholder: string }) {
  return <LiveSearchInput placeholder={placeholder} className="sm:w-80" />;
}
