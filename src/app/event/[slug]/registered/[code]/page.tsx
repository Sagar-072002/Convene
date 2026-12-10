import { CalendarDays, CheckCircle2, Clock, Download, MapPin, Globe, Ticket } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { buttonClasses } from "@/components/ui/button";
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
  const WhereIcon = event.mode === "ONLINE" ? Globe : MapPin;
  const where = event.mode === "ONLINE" ? "Online event" : (event.venue ?? "To be announced");

  return (
    <main className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-slate-50 px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-2xl animate-slide-up space-y-6">
        <div className="text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600" aria-hidden="true">
            <CheckCircle2 className="size-9" />
          </span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">You&apos;re registered!</h1>
          <p className="mt-2 text-slate-600">
            Thanks, <span className="font-semibold text-slate-900">{registration.fullName}</span>. Your spot at {event.name} is confirmed.
          </p>
        </div>

        {/* Ticket */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-xl shadow-indigo-500/10 ring-1 ring-slate-200">
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-100">Event ticket</p>
            <h2 className="mt-1 text-xl font-bold leading-snug">{event.name}</h2>
          </div>

          <div className="flex flex-col sm:flex-row">
            <dl className="flex-1 space-y-4 p-6 text-sm">
              <div className="flex items-start gap-3">
                <Ticket className="mt-0.5 size-4 shrink-0 text-indigo-500" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Ticket</dt>
                  <dd className="font-semibold text-slate-900">{registration.ticketCategory.name}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-indigo-500" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Date</dt>
                  <dd className="font-semibold text-slate-900">{formatDate(event.date)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-indigo-500" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Time</dt>
                  <dd className="font-semibold text-slate-900">
                    {event.startTime} - {event.endTime}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <WhereIcon className="mt-0.5 size-4 shrink-0 text-indigo-500" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Where</dt>
                  <dd className="font-semibold text-slate-900">{where}</dd>
                </div>
              </div>
            </dl>

            <div className="relative flex flex-col items-center justify-center gap-3 border-t border-dashed border-slate-300 p-6 sm:w-56 sm:border-l sm:border-t-0">
              <span className="absolute -top-3 left-1/2 hidden size-6 -translate-x-1/2 rounded-full bg-slate-50 sm:block sm:-left-3 sm:top-1/2 sm:-translate-y-1/2 sm:translate-x-0" aria-hidden="true" />
              <QrCode value={ticketUrl} label={`QR code for registration ${registration.registrationCode}`} className="w-36 rounded-lg ring-1 ring-slate-200" />
              <p className="font-mono text-sm font-bold tracking-widest text-slate-900">{registration.registrationCode}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <a href={`/event/${event.slug}/registered/${registration.registrationCode}/ticket`} download className={buttonClasses({ size: "lg" })}>
            <Download className="size-4" aria-hidden="true" />
            Download ticket
          </a>
          <Link href={`/event/${event.slug}`} className={buttonClasses({ variant: "secondary", size: "lg" })}>
            Back to event page
          </Link>
        </div>

        <p className="text-center text-sm text-slate-500">
          Keep your registration ID safe. You may be asked for it at the event.
          {isEmailConfigured() && <> A confirmation email is on its way to {maskEmail(registration.email)}.</>}
        </p>
      </div>
    </main>
  );
}
