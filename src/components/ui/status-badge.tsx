import type { EventStatus } from "@prisma/client";

import { Badge, type BadgeTone } from "./badge";

const STATUS_STYLES: Record<EventStatus, { label: string; tone: BadgeTone }> = {
  DRAFT: { label: "Draft", tone: "neutral" },
  PUBLISHED: { label: "Published", tone: "success" },
  CLOSED: { label: "Closed", tone: "warning" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
  TAKEN_DOWN: { label: "Taken down", tone: "danger" },
};

export function StatusBadge({ status }: { status: EventStatus }) {
  const { label, tone } = STATUS_STYLES[status];
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  );
}
