import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

interface EmptyStateProps {
  /** Main message. */
  message: string;
  title?: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ message, title, icon: Icon, action, className }: EmptyStateProps) {
  return (
    <div className={cn("bg-dots flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-stone-300 px-6 py-10 text-center", className)}>
      {Icon && <Icon className="mb-1 size-6 text-stone-400" aria-hidden="true" />}
      {title && <p className="font-display text-lg font-semibold text-stone-900">{title}</p>}
      <p className="max-w-sm text-sm text-stone-600">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
