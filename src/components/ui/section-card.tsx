import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { Card, CardHeader } from "./card";

interface SectionCardProps {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  /** Remove the inner padding, e.g. for tables that should reach the card edges. */
  flush?: boolean;
  className?: string;
}

export function SectionCard({ title, description, action, children, flush = false, className }: SectionCardProps) {
  return (
    <Card className={className}>
      <CardHeader title={title} description={description} action={action} />
      <div className={cn(!flush && "p-5")}>{children}</div>
    </Card>
  );
}
