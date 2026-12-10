import { Skeleton } from "@/components/ui/skeleton";

export default function EventSectionLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  );
}
