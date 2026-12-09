import { EventMode } from "@prisma/client";
import { z } from "zod";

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
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_PATTERN = /^\+?[0-9]{10,15}$/;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** Empty form inputs arrive as "" and are treated as "not provided". */
const optionalText = (max: number) =>
  z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), z.string().trim().max(max).optional());

const optionalPhone = z.preprocess(
  (value) => (typeof value === "string" ? value.replace(/[\s-]/g, "") || undefined : value),
  z.string().regex(PHONE_PATTERN, "Enter a valid phone number (10-15 digits)").optional(),
);

const eventDate = z
  .string()
  .regex(DATE_PATTERN, "Choose a date")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Choose a valid date")
  // One day of tolerance so users ahead of the server's timezone can still pick "today".
  .refine((value) => Date.parse(value) >= Date.now() - ONE_DAY_MS, "The event date cannot be in the past")
  .transform((value) => new Date(`${value}T00:00:00.000Z`));

export const eventSchema = z
  .object({
    name: z.string().trim().min(3, "Enter at least 3 characters").max(120, "Keep the name under 120 characters"),
    description: z.string().trim().min(10, "Describe the event in at least 10 characters").max(5000),
    category: z.enum(EVENT_CATEGORIES, { message: "Choose a category" }),
    date: eventDate,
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

export type EventInput = z.infer<typeof eventSchema>;
