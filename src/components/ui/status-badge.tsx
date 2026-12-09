import type { EventStatus } from "@prisma/client";

const STATUS_STYLES: Record<EventStatus, { label: string; className: string }> = {
  DRAFT: { label: "Draft", className: "bg-slate-100 text-slate-700" },
  PUBLISHED: { label: "Published", className: "bg-green-100 text-green-700" },
  CLOSED: { label: "Closed", className: "bg-amber-100 text-amber-700" },
  CANCELLED: { label: "Cancelled", className: "bg-red-100 text-red-700" },
  TAKEN_DOWN: { label: "Taken down", className: "bg-red-100 text-red-700" },
};

export function StatusBadge({ status }: { status: EventStatus }) {
  const { label, className } = STATUS_STYLES[status];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{label}</span>;
}
