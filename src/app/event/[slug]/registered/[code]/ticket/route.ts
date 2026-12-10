import { env } from "@/config/env";
import { getRegistrationForConfirmation } from "@/modules/registration/queries";
import { buildTicketSvg } from "@/modules/registration/ticket-svg";

interface RouteContext {
  params: Promise<{ slug: string; code: string }>;
}

/** Downloadable ticket. Like the confirmation page, it is reachable only with the registration's own code. */
export async function GET(_request: Request, { params }: RouteContext): Promise<Response> {
  const { slug, code } = await params;
  const registration = await getRegistrationForConfirmation(slug, code);
  if (!registration) return new Response("Not found", { status: 404 });

  const { event } = registration;
  const svg = buildTicketSvg({
    eventName: event.name,
    fullName: registration.fullName,
    ticketCategoryName: registration.ticketCategory.name,
    registrationCode: registration.registrationCode,
    eventDate: event.date,
    startTime: event.startTime,
    endTime: event.endTime,
    where: event.mode === "ONLINE" ? "Online" : (event.venue ?? "To be announced"),
    qrValue: `${env.NEXT_PUBLIC_APP_URL}/event/${event.slug}/registered/${registration.registrationCode}`,
  });

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="ticket-${registration.registrationCode}.svg"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
