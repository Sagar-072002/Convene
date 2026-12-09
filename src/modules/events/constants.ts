export const EVENT_FORM_STEPS = ["Basics", "Date & venue", "Organizer & media"] as const;

/** Which wizard step each server-validated field lives on, used to jump to the first error. */
export const EVENT_FIELD_STEP: Record<string, number> = {
  name: 0,
  category: 0,
  description: 0,
  date: 1,
  startTime: 1,
  endTime: 1,
  mode: 1,
  venue: 1,
  organizerName: 2,
  contactEmail: 2,
  contactPhone: 2,
  banner: 2,
  logo: 2,
};
