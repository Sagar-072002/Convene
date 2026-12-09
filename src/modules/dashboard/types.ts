import type { EventStatus } from "@prisma/client";

export interface DashboardStats {
  totalEvents: number;
  activeEvents: number;
  totalRegistrations: number;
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
