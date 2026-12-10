import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/format";
import { getOwnedEvent } from "@/modules/events/queries";
import { getFormFields } from "@/modules/form-builder/queries";
import { getParticipant } from "@/modules/participants/queries";

export const metadata: Metadata = { title: "Participant | Convene" };

function formatAnswer(value: unknown): string {
  if (value === undefined || value === null || value === "") return "-";
  return Array.isArray(value) ? value.join(", ") : String(value);
}

export default async function ParticipantDetailPage({ params }: { params: Promise<{ eventId: string; registrationId: string }> }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const { eventId, registrationId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) notFound();
  const participant = await getParticipant(event.id, registrationId);
  if (!participant) notFound();

  const fields = await getFormFields(event.id);
  const answers = (participant.answers ?? {}) as Record<string, unknown>;

  const summary: [string, string][] = [
    ["Registration ID", participant.registrationCode],
    ["Ticket category", participant.ticketCategory.name],
    ["Registered at", formatDateTime(participant.createdAt)],
  ];

  return (
    <div className="space-y-4">
      <Link href={`/dashboard/events/${event.id}/participants`} className="text-sm font-medium text-indigo-600 hover:underline">
        ← All participants
      </Link>
      <h2 className="text-xl font-semibold text-slate-900">{participant.fullName}</h2>
      <dl className="grid gap-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2">
        {summary.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
            <dd className="mt-1 break-words text-sm text-slate-900">{value}</dd>
          </div>
        ))}
        {fields.map((field) => (
          <div key={field.id}>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{field.label}</dt>
            <dd className="mt-1 whitespace-pre-line break-words text-sm text-slate-900">{formatAnswer(answers[field.id])}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
