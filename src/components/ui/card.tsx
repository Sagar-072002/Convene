import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { SectionHeading } from "./section-heading";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("min-w-0 rounded-xl border border-stone-200 bg-white", className)}>{children}</div>;
}

interface CardHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function CardHeader({ title, description, action }: CardHeaderProps) {
  return <SectionHeading title={title} description={description} action={action} className="border-b border-stone-200 px-5 py-4" />;
}
