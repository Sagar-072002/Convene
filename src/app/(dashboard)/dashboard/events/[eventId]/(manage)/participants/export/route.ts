import { getCurrentOrganization } from "@/lib/auth/session";
import { toCsv } from "@/lib/csv";
import { parseParticipantFilters } from "@/lib/validations/participant-filters";
import { getOwnedEvent } from "@/modules/events/queries";
import { getFormFields } from "@/modules/form-builder/queries";
import { getAllParticipants } from "@/modules/participants/queries";

interface RouteContext {
  params: Promise<{ eventId: string }>;
}

export async function GET(request: Request, { params }: RouteContext): Promise<Response> {
  const organization = await getCurrentOrganization();
  if (!organization) return new Response("Unauthorized", { status: 401 });

  const { eventId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) return new Response("Not found", { status: 404 });

  // The export honours the same search and filters as the participants page.
  const filters = parseParticipantFilters(Object.fromEntries(new URL(request.url).searchParams));
  const [fields, participants] = await Promise.all([getFormFields(event.id), getAllParticipants(event.id, filters)]);

  const header = ["Registration ID", "Registered at", "Ticket category", "Checked in at", ...fields.map((field) => field.label)];
  const rows = participants.map((participant) => {
    const answers = (participant.answers ?? {}) as Record<string, unknown>;
    return [participant.registrationCode, participant.createdAt.toISOString(), participant.ticketCategory.name, participant.checkedInAt?.toISOString() ?? "", ...fields.map((field) => answers[field.id])];
  });

  // The BOM makes Excel open the file as UTF-8, so names with accents display correctly.
  const body = `\uFEFF${toCsv([header, ...rows])}`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}-participants.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
