import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { getOwnedEvent } from "@/modules/events/queries";
import { FormBuilderEditor } from "@/modules/form-builder/components/form-builder-editor";
import { getOrCreateFormFields } from "@/modules/form-builder/queries";

export const metadata: Metadata = { title: "Registration form | Convene" };

export default async function RegistrationFormPage({ params }: { params: Promise<{ eventId: string }> }) {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  const { eventId } = await params;
  const event = await getOwnedEvent(eventId, organization.id);
  if (!event) notFound();

  const fields = await getOrCreateFormFields(event.id);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Registration form</h1>
      <p className="text-sm text-slate-600">Choose what to collect from participants for {event.name}.</p>
      <FormBuilderEditor eventId={event.id} initialFields={fields} />
    </div>
  );
}
