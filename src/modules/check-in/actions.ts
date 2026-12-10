"use server";

import { getCurrentOrganization } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getOwnedEvent } from "@/modules/events/queries";
import { parseRegistrationCode } from "./parse-code";

export interface CheckedInPerson {
  id: string;
  fullName: string;
  ticketCategoryName: string;
  checkedInAt: string | null;
}

export type CheckInResult = { ok: true; person: CheckedInPerson; alreadyCheckedIn: boolean } | { ok: false; message: string };

async function ownedEventId(eventId: string): Promise<string | null> {
  const organization = await getCurrentOrganization();
  if (!organization) return null;
  const event = await getOwnedEvent(eventId, organization.id);
  return event?.id ?? null;
}

const personSelect = { id: true, fullName: true, checkedInAt: true, ticketCategory: { select: { name: true } } } as const;

function toPerson(row: { id: string; fullName: string; checkedInAt: Date | null; ticketCategory: { name: string } }): CheckedInPerson {
  return { id: row.id, fullName: row.fullName, ticketCategoryName: row.ticketCategory.name, checkedInAt: row.checkedInAt?.toISOString() ?? null };
}

/** Checks someone in by the registration ID (typed, or scanned from a ticket's QR code). */
export async function checkInByCodeAction(eventId: string, input: string): Promise<CheckInResult> {
  if (!(await ownedEventId(eventId))) return { ok: false, message: "Event not found." };

  const code = parseRegistrationCode(typeof input === "string" ? input : "");
  if (!code) return { ok: false, message: "That does not look like a registration ID." };

  // The event id is part of the lookup, so a code from another event never matches.
  const registration = await prisma.registration.findFirst({ where: { registrationCode: code, eventId }, select: personSelect });
  if (!registration) return { ok: false, message: `No registration ${code} for this event.` };
  if (registration.checkedInAt) return { ok: true, person: toPerson(registration), alreadyCheckedIn: true };

  const updated = await prisma.registration.update({ where: { id: registration.id }, data: { checkedInAt: new Date() }, select: personSelect });
  return { ok: true, person: toPerson(updated), alreadyCheckedIn: false };
}

/** Checks a person in or undoes it from the roster. */
export async function setCheckInAction(eventId: string, registrationId: string, checkedIn: boolean): Promise<CheckInResult> {
  if (!(await ownedEventId(eventId))) return { ok: false, message: "Event not found." };
  if (typeof checkedIn !== "boolean") return { ok: false, message: "Invalid request." };

  const result = await prisma.registration.updateMany({ where: { id: registrationId, eventId }, data: { checkedInAt: checkedIn ? new Date() : null } });
  if (result.count === 0) return { ok: false, message: "Registration not found." };

  const registration = await prisma.registration.findUniqueOrThrow({ where: { id: registrationId }, select: personSelect });
  return { ok: true, person: toPerson(registration), alreadyCheckedIn: false };
}
