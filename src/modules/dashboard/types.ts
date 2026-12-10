import type { EventStatus } from "@prisma/client";

export interface DashboardStats {
  totalEvents: number;
  activeEvents: number;
  totalRegistrations: number;
  checkedIn: number;
}

export interface EventSummary {
  id: string;
  name: string;
  slug: string;
  date: Date;
  status: EventStatus;
  registrationCount: number;
}

export interface RecentRegistration {
  id: string;
  registrationCode: string;
  fullName: string;
  email: string;
  createdAt: Date;
  eventName: string;
  ticketCategoryName: string;
}

export interface EventCardData {
  id: string;
  name: string;
  slug: string;
  category: string;
  date: Date;
  mode: "ONLINE" | "OFFLINE";
  venue: string | null;
  status: EventStatus;
  bannerUrl: string | null;
  registrationCount: number;
  /** Total seats across ticket categories (the event-wide limit is applied if lower). */
  capacity: number;
}
