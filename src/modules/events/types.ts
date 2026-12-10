/** Values used to pre-fill the event form when editing an existing event. */
export interface EventFormValues {
  name: string;
  description: string;
  category: string;
  /** YYYY-MM-DD */
  date: string;
  startTime: string;
  endTime: string;
  mode: "ONLINE" | "OFFLINE";
  venue: string;
  organizerName: string;
  contactEmail: string;
  contactPhone: string;
  bannerUrl: string | null;
  logoUrl: string | null;
}
