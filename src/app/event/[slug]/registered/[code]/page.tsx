import { CalendarDays, CalendarPlus, Clock, Download, Globe, MapPin, Ticket } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Logo } from "@/components/layout/logo";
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

  const details = [
    { icon: Ticket, label: "Ticket", value: registration.ticketCategory.name },
    { icon: CalendarDays, label: "Date", value: formatDate(event.date) },
    { icon: Clock, label: "Time", value: `${event.startTime} - ${event.endTime}` },
    { icon: WhereIcon, label: "Where", value: where },
  ];

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-2xl animate-slide-up">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">You&apos;re in, {registration.fullName.split(" ")[0]}.</h1>
        <p className="mt-3 text-lg text-stone-600">Your registration for {event.name} is confirmed. Show the QR code below when you arrive.</p>

        <div className="mt-8 overflow-hidden rounded-xl border border-stone-300 bg-white">
          <div className="flex items-center justify-between bg-brand-700 px-6 py-4 text-white">
            <p className="font-display text-xl font-semibold">{event.name}</p>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-100">Ticket</p>
          </div>

          <div className="flex flex-col sm:flex-row">
            <dl className="grid flex-1 grid-cols-2 gap-5 p-6 text-sm">
              {details.map(({ icon: Icon, label, value }) => (
                <div key={label}>
                  <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-stone-500">
                    <Icon className="size-3.5" aria-hidden="true" />
                    {label}
                  </dt>
                  <dd className="mt-1 font-semibold text-stone-900">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-col items-center justify-center gap-2 border-t border-dashed border-stone-300 p-6 sm:w-52 sm:border-l sm:border-t-0">
              <QrCode value={ticketUrl} label={`QR code for registration ${registration.registrationCode}`} className="w-32" />
              <p className="font-mono text-sm font-bold tracking-widest text-stone-900">{registration.registrationCode}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`/event/${event.slug}/registered/${registration.registrationCode}/ticket`} download className={buttonClasses({ size: "lg" })}>
            <Download className="size-4" aria-hidden="true" />
            Download ticket
          </a>
          <a href={`/event/${event.slug}/calendar`} className={buttonClasses({ variant: "secondary", size: "lg" })}>
            <CalendarPlus className="size-4" aria-hidden="true" />
            Add to calendar
          </a>
          <Link href={`/event/${event.slug}`} className={buttonClasses({ variant: "ghost", size: "lg" })}>
            Back to event page
          </Link>
        </div>

        <p className="mt-6 text-sm text-stone-500">
          Keep your registration ID safe.
          {isEmailConfigured() && <> A confirmation email is on its way to {maskEmail(registration.email)}.</>}
        </p>
      </div>
    </main>
  );
}
