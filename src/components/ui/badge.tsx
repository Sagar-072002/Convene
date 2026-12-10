import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info" | "brand" | "accent";

const TONES: Record<BadgeTone, { badge: string; dot: string }> = {
  neutral: { badge: "bg-stone-100 text-stone-700", dot: "bg-stone-400" },
  success: { badge: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  warning: { badge: "bg-accent-50 text-accent-800", dot: "bg-accent-400" },
  danger: { badge: "bg-red-50 text-red-700", dot: "bg-red-500" },
  info: { badge: "bg-sky-50 text-sky-800", dot: "bg-sky-500" },
  brand: { badge: "bg-brand-50 text-brand-800", dot: "bg-brand-500" },
  accent: { badge: "bg-accent-100 text-accent-800", dot: "bg-accent-500" },
};

interface BadgeProps {
  tone?: BadgeTone;
  /** Shows a small colored dot before the label. */
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", dot = false, children, className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium", TONES[tone].badge, className)}>
      {dot && <span className={cn("size-1.5 rounded-full", TONES[tone].dot)} aria-hidden="true" />}
      {children}
    </span>
  );
}
