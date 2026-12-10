import "server-only";

import { prisma } from "@/lib/prisma";

/** Looks a registration up by its code, but only under the event slug in the URL. */
export function getRegistrationForConfirmation(slug: string, registrationCode: string) {
  return prisma.registration.findFirst({
    where: { registrationCode, event: { slug } },
    select: {
      registrationCode: true,
      fullName: true,
      email: true,
      createdAt: true,
      ticketCategory: { select: { name: true } },
      event: { select: { name: true, slug: true, date: true, startTime: true, endTime: true, mode: true, venue: true } },
    },
  });
}
