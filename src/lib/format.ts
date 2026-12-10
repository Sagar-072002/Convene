// Event dates are stored as UTC midnight of the chosen calendar day, so format them in UTC.
const dateFormatter = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

export function formatDate(date: Date): string {
  return dateFormatter.format(date);
}

export function formatDateTime(date: Date): string {
  return dateTimeFormatter.format(date);
}

export function startOfToday(now: Date = new Date()): Date {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return start;
}

const relativeFormatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 60 * 60 * 1000],
  ["month", 30 * 24 * 60 * 60 * 1000],
  ["day", 24 * 60 * 60 * 1000],
  ["hour", 60 * 60 * 1000],
  ["minute", 60 * 1000],
];

/** "5 minutes ago", "yesterday", "3 days ago". */
export function formatRelativeTime(date: Date, now: Date = new Date()): string {
  const difference = date.getTime() - now.getTime();
  for (const [unit, size] of RELATIVE_UNITS) {
    if (Math.abs(difference) >= size) return relativeFormatter.format(Math.round(difference / size), unit);
  }
  return "just now";
}

const monthFormatter = new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: "UTC" });
const dayFormatter = new Intl.DateTimeFormat("en-IN", { day: "numeric", timeZone: "UTC" });

/** Month and day of an event date (stored as UTC midnight), for calendar-style tiles. */
export function formatDateTile(date: Date): { month: string; day: string } {
  return { month: monthFormatter.format(date), day: dayFormatter.format(date) };
}
