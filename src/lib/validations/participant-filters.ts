import { z } from "zod";

import { DATE_PATTERN } from "./common";

export const PARTICIPANTS_PAGE_SIZE = 20;

const optionalDate = z
  .string()
  .regex(DATE_PATTERN)
  .refine((value) => !Number.isNaN(Date.parse(value)))
  .optional()
  .catch(undefined);

/** Search and filter values read from the URL. Invalid values are ignored instead of failing the page. */
export const participantFiltersSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  category: z.string().max(64).optional().catch(undefined),
  from: optionalDate,
  to: optionalDate,
  page: z.coerce.number().int().min(1).max(100000).catch(1),
});

export type ParticipantFilters = z.infer<typeof participantFiltersSchema>;

export function parseParticipantFilters(searchParams: Record<string, string | string[] | undefined>): ParticipantFilters {
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  return participantFiltersSchema.parse({
    q: first(searchParams.q) || undefined,
    category: first(searchParams.category) || undefined,
    from: first(searchParams.from) || undefined,
    to: first(searchParams.to) || undefined,
    page: first(searchParams.page) ?? 1,
  });
}
