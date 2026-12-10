import { CalendarCheck, LayoutTemplate, QrCode, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { Logo } from "@/components/layout/logo";

const HIGHLIGHTS = [
  { icon: LayoutTemplate, title: "No-code landing pages", text: "Build and preview a beautiful event page in minutes." },
  { icon: CalendarCheck, title: "Custom registration forms", text: "Collect exactly what you need, with seat limits that just work." },
  { icon: QrCode, title: "Tickets with QR codes", text: "Participants get an instant confirmation and downloadable ticket." },
  { icon: ShieldCheck, title: "Private by design", text: "Your events and attendee data are visible only to you." },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(480px,560px)]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 size-[28rem] rounded-full bg-violet-400/20 blur-3xl" aria-hidden="true" />

        <Logo light className="relative" />

        <div className="relative max-w-xl">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">Run events people remember.</h2>
          <p className="mt-4 text-lg text-indigo-100">From the first announcement to the last check-in, manage everything in one place. Free registration for every event.</p>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur" aria-hidden="true">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-0.5 text-sm text-indigo-100/90">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-indigo-200">© Convene. Event management and registration.</p>
      </aside>

      <main className="flex items-center justify-center bg-white px-4 py-10 sm:px-8">
        <div className="w-full max-w-md animate-slide-up">
          <Logo className="mb-8 lg:hidden" />
          {children}
        </div>
      </main>
    </div>
  );
}
