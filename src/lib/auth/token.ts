import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";

import { env } from "@/config/env";
import { SESSION_MAX_AGE_SECONDS } from "./constants";

const payloadSchema = z.object({
  sub: z.string().min(1),
  role: z.enum(["ORGANIZER", "ADMIN"]),
});

export type SessionPayload = z.infer<typeof payloadSchema>;

const secretKey = new TextEncoder().encode(env.AUTH_SECRET);

export function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(secretKey);
}

/** Returns the verified payload, or null for a missing, tampered or expired token. */
export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey, { algorithms: ["HS256"] });
    const parsed = payloadSchema.safeParse(payload);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
