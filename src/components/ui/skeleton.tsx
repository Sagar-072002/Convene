import { cn } from "@/lib/cn";

/** Pulsing placeholder block shown while data loads. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-slate-200/70", className)} aria-hidden="true" />;
}
