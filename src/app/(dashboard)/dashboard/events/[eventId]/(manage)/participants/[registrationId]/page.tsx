import { ArrowLeft, Mail, Phone, Ticket } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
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

  return (
    <div className="space-y-5">
      <Link href={`/dashboard/events/${event.id}/participants`} className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All participants
      </Link>

      <Card>
        <div className="flex flex-wrap items-center gap-4 p-5">
          <Avatar name={participant.fullName} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-semibold text-stone-900">{participant.fullName}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-3.5" aria-hidden="true" />
                {participant.email}
              </span>
              {participant.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-3.5" aria-hidden="true" />
                  {participant.phone}
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <Badge tone="brand">
              <Ticket className="size-3" aria-hidden="true" />
              {participant.ticketCategory.name}
            </Badge>
            <p className="mt-1.5 font-mono text-xs text-stone-500">{participant.registrationCode}</p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Registration details" description={`Submitted ${formatDateTime(participant.createdAt)}`} />
        <dl className="grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.id}>
              <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">{field.label}</dt>
              <dd className="mt-1 whitespace-pre-line break-words text-sm text-stone-900">{formatAnswer(answers[field.id])}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
