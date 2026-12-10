const DAY_MS = 24 * 60 * 60 * 1000;

export interface DailyCount {
  /** UTC calendar day as YYYY-MM-DD. */
  date: string;
  count: number;
}

function utcDayKey(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

/**
 * Turns sparse "day -> count" rows into one entry per day for the last `days` days (oldest first),
 * filling days with no registrations with 0 so gaps show up as gaps instead of disappearing.
 */
export function fillDailyCounts(rows: DailyCount[], days: number, now: Date = new Date()): DailyCount[] {
  const countByDate = new Map(rows.map((row) => [row.date, row.count]));
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  return Array.from({ length: days }, (_, index) => {
    const date = utcDayKey(today - (days - 1 - index) * DAY_MS);
    return { date, count: countByDate.get(date) ?? 0 };
  });
}

/** A round upper bound for an axis, so ticks land on clean whole numbers (5, 10, 20, 50 ...). */
export function niceAxisMax(maxValue: number): number {
  if (maxValue <= 5) return 5;
  const magnitude = 10 ** Math.floor(Math.log10(maxValue));
  for (const step of [1, 2, 5, 10]) {
    if (maxValue <= step * magnitude) return step * magnitude;
  }
  return 10 * magnitude;
}

/** Evenly spaced whole-number ticks from 0 to the axis maximum. */
export function axisTicks(axisMax: number): number[] {
  const intervals = axisMax <= 5 ? axisMax : 4;
  const step = axisMax / intervals;
  return Array.from({ length: intervals + 1 }, (_, index) => Math.round(index * step));
}
