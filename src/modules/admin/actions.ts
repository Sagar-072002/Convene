"use server";

import { revalidatePath } from "next/cache";

import { getCurrentAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export type AdminActionResult = { ok: true } | { ok: false; message: string };

async function requireAdmin(): Promise<boolean> {
  return (await getCurrentAdmin()) !== null;
}

/** Activates or deactivates an organization. Deactivated organizations cannot log in and their public events go offline. */
export async function setOrganizationActiveAction(organizationId: string, isActive: boolean): Promise<AdminActionResult> {
  if (!(await requireAdmin())) return { ok: false, message: "Admin access required." };
  if (typeof isActive !== "boolean") return { ok: false, message: "Invalid request." };

  // Only organizer accounts can be changed, so admins can never lock themselves or each other out.
  const result = await prisma.organization.updateMany({ where: { id: organizationId, role: "ORGANIZER" }, data: { isActive } });
  if (result.count === 0) return { ok: false, message: "Organization not found." };

  revalidatePath("/admin");
  revalidatePath("/admin/organizations");
  revalidatePath("/admin/events");
  return { ok: true };
}

/** Takes an event offline. The organizer cannot republish it; only an admin can restore it. */
export async function takeDownEventAction(eventId: string): Promise<AdminActionResult> {
  if (!(await requireAdmin())) return { ok: false, message: "Admin access required." };

  const result = await prisma.event.updateMany({ where: { id: eventId, status: { not: "TAKEN_DOWN" } }, data: { status: "TAKEN_DOWN" } });
  if (result.count === 0) return { ok: false, message: "Event not found or already taken down." };

  revalidatePath("/admin");
  revalidatePath("/admin/events");
  return { ok: true };
}

/** Restores a taken-down event to draft, so its organizer can review it and publish again. */
export async function restoreEventAction(eventId: string): Promise<AdminActionResult> {
  if (!(await requireAdmin())) return { ok: false, message: "Admin access required." };

  const result = await prisma.event.updateMany({ where: { id: eventId, status: "TAKEN_DOWN" }, data: { status: "DRAFT" } });
  if (result.count === 0) return { ok: false, message: "Event not found or not taken down." };

  revalidatePath("/admin");
  revalidatePath("/admin/events");
  return { ok: true };
}
