import { cn } from "@/lib/cn";

/** Wordmark: lowercase serif with a saffron full stop. */
export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("font-display text-[26px] font-semibold leading-none tracking-tight", light ? "text-white" : "text-brand-800", className)}>
      convene<span className="text-accent-400">.</span>
    </span>
  );
}
