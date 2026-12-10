import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  title: string;
  description?: string;
  /** "page" for the heading of a whole tab or page, "card" for the header of a card. */
  variant?: "page" | "card";
  as?: "h1" | "h2" | "h3";
  /** Buttons or links shown on the right. */
  action?: ReactNode;
  className?: string;
}

/**
 * The one place that decides how a title and its subtitle look, so every section in the app
 * uses the same sizes and colors: near-black title, a readable (not faint) gray subtitle.
 */
export function SectionHeading({ title, description, variant = "card", as: Tag = "h2", action, className }: SectionHeadingProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <Tag className={cn("text-stone-900", variant === "page" ? "font-display text-2xl font-semibold tracking-tight" : "text-[15px] font-semibold")}>{title}</Tag>
        {description && <p className={cn("text-stone-600", variant === "page" ? "mt-1 text-sm" : "mt-0.5 text-[13px] leading-snug")}>{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
