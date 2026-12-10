interface SearchFormProps {
  action: string;
  defaultValue?: string;
  placeholder: string;
}

/** Plain GET search box: the query lives in the URL. */
export function SearchForm({ action, defaultValue, placeholder }: SearchFormProps) {
  return (
    <form method="get" action={action} className="flex gap-2">
      <label htmlFor="admin-search" className="sr-only">
        Search
      </label>
      <input
        id="admin-search"
        name="q"
        defaultValue={defaultValue}
        maxLength={100}
        placeholder={placeholder}
        className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 sm:max-w-sm"
      />
      <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
        Search
      </button>
    </form>
  );
}
