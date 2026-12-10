import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";
import type { Organization } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS } from "./constants";
import { signSessionToken, verifySessionToken, type SessionPayload } from "./token";

export async function createSession(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export type CurrentOrganization = Omit<Organization, "passwordHash">;

/**
 * Resolves the signed-in organization from the session cookie and re-checks it
 * in the database, so deactivated or deleted accounts lose access immediately.
 */
export const getCurrentOrganization = cache(async (): Promise<CurrentOrganization | null> => {
  const cookieStore = await cookies();
  const session = await verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!session) return null;

  const organization = await prisma.organization.findUnique({
    where: { id: session.sub },
    omit: { passwordHash: true },
  });
  return organization?.isActive ? organization : null;
});

/** The signed-in platform admin, or null for everyone else (including normal organizations). */
export const getCurrentAdmin = cache(async (): Promise<CurrentOrganization | null> => {
  const account = await getCurrentOrganization();
  return account?.role === "ADMIN" ? account : null;
});
