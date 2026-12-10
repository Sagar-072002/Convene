import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { QrCode } from "@/components/ui/qr-code";
import { env } from "@/config/env";
import { isEmailConfigured } from "@/lib/email/mailer";
import { formatDate } from "@/lib/format";
import { maskEmail } from "@/modules/registration/code";
import { getRegistrationForConfirmation } from "@/modules/registration/queries";

export const metadata: Metadata = { title: "Registration confirmed | Convene", robots: { index: false } };

export const dynamic = "force-dynamic";

interface ConfirmationPageProps {
  params: Promise<{ slug: string; code: string }>;
}

export default async function RegistrationConfirmationPage({ params }: ConfirmationPageProps) {
  const { slug, code } = await params;
  const registration = await getRegistrationForConfirmation(slug, code);
  if (!registration) notFound();

  const { event } = registration;
  const ticketUrl = `${env.NEXT_PUBLIC_APP_URL}/event/${event.slug}/registered/${registration.registrationCode}`;
  const where = event.mode === "ONLINE" ? "Online" : (event.venue ?? "To be announced");

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-lg space-y-6 rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700" aria-hidden="true">
          ✓
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">You&apos;re registered!</h1>
          <p className="mt-1 text-sm text-slate-600">
            Thanks, {registration.fullName}. Your spot at <strong>{event.name}</strong> is confirmed.
          </p>
        </div>

        <div className="rounded-xl bg-indigo-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-indigo-700">Registration ID</p>
          <p className="mt-1 text-2xl font-bold tracking-widest text-slate-900">{registration.registrationCode}</p>
          <p className="mt-1 text-xs text-slate-500">Keep this ID. You may be asked for it at the event.</p>
        </div>

        <div className="mx-auto w-44 space-y-2">
          <QrCode value={ticketUrl} label={`QR code for registration ${registration.registrationCode}`} className="w-full rounded-lg ring-1 ring-slate-200" />
          <a
            href={`/event/${event.slug}/registered/${registration.registrationCode}/ticket`}
            download
            className="block rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Download ticket
          </a>
        </div>

        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-left text-sm">
          <dt className="text-slate-500">Ticket</dt>
          <dd className="text-slate-900">{registration.ticketCategory.name}</dd>
          <dt className="text-slate-500">When</dt>
          <dd className="text-slate-900">
            {formatDate(event.date)}, {event.startTime} - {event.endTime}
          </dd>
          <dt className="text-slate-500">Where</dt>
          <dd className="text-slate-900">{where}</dd>
        </dl>

        {isEmailConfigured() && <p className="text-xs text-slate-500">A confirmation email is on its way to {maskEmail(registration.email)}.</p>}

        <Link href={`/event/${event.slug}`} className="inline-block text-sm font-semibold text-indigo-600 hover:underline">
          Back to the event page
        </Link>
      </div>
    </main>
  );
}
