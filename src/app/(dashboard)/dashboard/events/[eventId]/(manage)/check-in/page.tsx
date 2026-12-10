import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { CheckInDesk } from "@/modules/check-in/components/check-in-desk";
import { getCheckInRoster } from "@/modules/check-in/queries";
import { getOwnedEvent } from "@/modules/events/queries";

export const metadata: Metadata = { title: "Check-in | Convene" };

export default async function CheckInPage({ params }: { params: Promise<{ eventId: string }> }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const { eventId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) notFound();

  const roster = await getCheckInRoster(event.id);
  return <CheckInDesk eventId={event.id} initialRoster={roster.map((row) => ({ ...row, checkedInAt: row.checkedInAt?.toISOString() ?? null }))} />;
}
