"use client";

import { useIsClient } from "@/lib/hooks/use-is-client";

interface LocalDateTimeProps {
  /** ISO timestamp. */
  value: string;
}

const formatter = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** Shows a timestamp in the visitor's own timezone. Renders nothing on the server to avoid mismatches. */
export function LocalDateTime({ value }: LocalDateTimeProps) {
  const isClient = useIsClient();
  return <time dateTime={value}>{isClient ? formatter.format(new Date(value)) : "…"}</time>;
}
