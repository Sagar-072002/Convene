export default function EventSectionLoading() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-24 rounded-xl bg-slate-200" />
        ))}
      </div>
      <div className="h-48 rounded-xl bg-slate-200" />
    </div>
  );
}
