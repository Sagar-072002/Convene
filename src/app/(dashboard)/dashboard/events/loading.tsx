import { Skeleton } from "@/components/ui/skeleton";

export default function EventsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading events" className="space-y-6">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-9 w-96 max-w-full" />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-72 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
