export interface AttentionEvent {
  id: string;
  name: string;
  status: "DRAFT" | "PUBLISHED" | "CLOSED" | "CANCELLED" | "TAKEN_DOWN";
  /** Event date as UTC midnight. */
  date: Date;
  registrationEnd: Date | null;
  ticketCategoryCount: number;
  registrationCount: number;
  /** Seats available across ticket categories, capped by the event-wide limit. */
  capacity: number;
}

export interface AttentionItem {
  key: string;
  tone: "warning" | "info";
  message: string;
  href: string;
  cta: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const ALMOST_FULL_PERCENT = 90;

function daysUntil(date: Date, now: Date): number {
  const startOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((date.getTime() - startOfToday) / DAY_MS);
}

/**
 * Things an organizer should act on, worked out from their events: unfinished drafts, events that are
 * nearly full, registration windows about to close, and events that start soon.
 */
export function computeAttentionItems(events: AttentionEvent[], now: Date = new Date()): AttentionItem[] {
  const items: AttentionItem[] = [];

  for (const event of events) {
    const base = `/dashboard/events/${event.id}`;

    if (event.status === "DRAFT" && event.ticketCategoryCount === 0) {
      items.push({ key: `${event.id}-tickets`, tone: "warning", message: `${event.name} has no ticket categories yet, so it cannot be published.`, href: `${base}/tickets`, cta: "Add tickets" });
      continue;
    }
    if (event.status !== "PUBLISHED") continue;

    const dayDifference = daysUntil(event.date, now);
    if (dayDifference < 0) continue;

    const percent = event.capacity > 0 ? Math.round((event.registrationCount / event.capacity) * 100) : 0;
    if (event.capacity > 0 && percent >= ALMOST_FULL_PERCENT) {
      const left = Math.max(event.capacity - event.registrationCount, 0);
      items.push({ key: `${event.id}-full`, tone: "warning", message: left === 0 ? `${event.name} is sold out.` : `${event.name} is almost full: ${left} ${left === 1 ? "seat" : "seats"} left.`, href: `${base}/tickets`, cta: "Adjust seats" });
    }

    if (event.registrationEnd) {
      const hoursLeft = (event.registrationEnd.getTime() - now.getTime()) / (60 * 60 * 1000);
      if (hoursLeft > 0 && hoursLeft <= 72) {
        items.push({ key: `${event.id}-closing`, tone: "info", message: `Registration for ${event.name} closes in ${hoursLeft < 24 ? `${Math.max(1, Math.round(hoursLeft))} hours` : `${Math.round(hoursLeft / 24)} days`}.`, href: `${base}/tickets`, cta: "Review" });
      }
    }

    if (dayDifference <= 7 && event.registrationCount === 0) {
      items.push({ key: `${event.id}-empty`, tone: "warning", message: `${event.name} is ${dayDifference === 0 ? "today" : `in ${dayDifference} ${dayDifference === 1 ? "day" : "days"}`} with no registrations.`, href: base, cta: "Share the link" });
    }

    if (dayDifference <= 1 && event.registrationCount > 0) {
      items.push({ key: `${event.id}-checkin`, tone: "info", message: `${event.name} is ${dayDifference === 0 ? "today" : "tomorrow"}. The check-in desk is ready.`, href: `${base}/check-in`, cta: "Open check-in" });
    }
  }

  return items;
}
