import { env } from "@/config/env";
import { buildIcs } from "@/lib/ics";
import { getPublicEventBySlug } from "@/modules/public-event/queries";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

/** "Add to calendar" download for a public event. */
export async function GET(_request: Request, { params }: RouteContext): Promise<Response> {
  const { slug } = await params;
  const event = await getPublicEventBySlug(slug);
  if (!event) return new Response("Not found", { status: 404 });

  const ics = buildIcs({
    uid: `${event.id}@convene`,
    title: event.name,
    description: event.description.slice(0, 500),
    location: event.mode === "ONLINE" ? (event.venue ?? "Online") : (event.venue ?? undefined),
    url: `${env.NEXT_PUBLIC_APP_URL}/event/${event.slug}`,
    date: event.date,
    startTime: event.startTime,
    endTime: event.endTime,
  });

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}.ics"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
