import { EventMode } from "@prisma/client";
import { z } from "zod";

import { DATE_PATTERN, PHONE_ERROR_MESSAGE, PHONE_PATTERN } from "./common";

export const EVENT_CATEGORIES = [
  "Conference",
  "Workshop",
  "Hackathon",
  "Meetup",
  "Webinar",
  "Cultural",
  "Sports",
  "Other",
] as const;

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;


const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** Empty form inputs arrive as "" and are treated as "not provided". */
const optionalText = (max: number) =>
  z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), z.string().trim().max(max).optional());

const optionalPhone = z.preprocess(
  (value) => (typeof value === "string" ? value.replace(/[\s-]/g, "") || undefined : value),
  z.string().regex(PHONE_PATTERN, PHONE_ERROR_MESSAGE).optional(),
);

/** Event dates are calendar days stored as UTC midnight. New events cannot be in the past; existing ones can still be edited. */
function eventDate(allowPast: boolean) {
  return z
    .string()
    .regex(DATE_PATTERN, "Choose a date")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Choose a valid date")
    // One day of tolerance so users ahead of the server's timezone can still pick "today".
    .refine((value) => allowPast || Date.parse(value) >= Date.now() - ONE_DAY_MS, "The event date cannot be in the past")
    .transform((value) => new Date(`${value}T00:00:00.000Z`));
}


function createEventSchema(allowPastDate: boolean) {
  return z
    .object({
      name: z.string().trim().min(3, "Enter at least 3 characters").max(120, "Keep the name under 120 characters"),
      description: z.string().trim().min(10, "Describe the event in at least 10 characters").max(5000),
      category: z.enum(EVENT_CATEGORIES, { message: "Choose a category" }),
      date: eventDate(allowPastDate),
      startTime: z.string().regex(TIME_PATTERN, "Choose a start time"),
      endTime: z.string().regex(TIME_PATTERN, "Choose an end time"),
      mode: z.nativeEnum(EventMode, { message: "Choose online or offline" }),
      venue: optionalText(300),
      organizerName: z.string().trim().min(2, "Enter the organizer name").max(100),
      contactEmail: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
      contactPhone: optionalPhone,
    })
    .refine((data) => data.endTime > data.startTime, {
      path: ["endTime"],
      message: "End time must be after the start time",
    })
    .refine((data) => data.mode === EventMode.ONLINE || Boolean(data.venue), {
      path: ["venue"],
      message: "Enter the venue for an offline event",
    });
}

export const eventSchema = createEventSchema(false);
export const eventUpdateSchema = createEventSchema(true);

export type EventInput = z.infer<typeof eventSchema>;
