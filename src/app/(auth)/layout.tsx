import type { ReactNode } from "react";

import { Logo } from "@/components/layout/logo";
import { Avatar } from "@/components/ui/avatar";

const POINTS = ["Landing page builder with live preview", "Custom registration forms and seat limits", "QR tickets and on-site check-in", "CSV export of every participant"];

const SAMPLE_PEOPLE = [
  { name: "Aarav Sharma", ticket: "Student Pass", when: "2 min ago" },
  { name: "Meera Iyer", ticket: "VIP", when: "14 min ago" },
  { name: "Kabir Singh", ticket: "General", when: "1 hr ago" },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-900 p-12 text-white lg:flex">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-30 [filter:invert(1)]" aria-hidden="true" />
        <Logo light className="relative" />

        <div className="relative">
          <h2 className="max-w-lg font-display text-5xl font-semibold leading-[1.1] tracking-tight">Everything an event needs, from sign-up page to check-in.</h2>
          <ul className="mt-8 space-y-2.5 text-brand-100">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3 text-base">
                <span className="size-1.5 shrink-0 rounded-full bg-accent-400" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>

          <div className="mt-12 max-w-md rounded-xl bg-white p-5 text-stone-900 shadow-xl" aria-hidden="true">
            <div className="flex items-baseline justify-between">
              <p className="font-display text-lg font-semibold">TechFest 2027</p>
              <p className="text-xs text-stone-500">45 of 150 seats</p>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100">
              <div className="h-full w-[30%] rounded-full bg-brand-600" />
            </div>
            <ul className="mt-4 divide-y divide-stone-100">
              {SAMPLE_PEOPLE.map((person) => (
                <li key={person.name} className="flex items-center gap-3 py-2.5">
                  <Avatar name={person.name} size="sm" />
                  <span className="flex-1 text-sm font-medium">{person.name}</span>
                  <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[11px] font-medium text-brand-800">{person.ticket}</span>
                  <span className="w-16 text-right text-xs text-stone-500">{person.when}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="relative text-sm text-brand-200">Free registration for every event you run.</p>
      </aside>

      <main className="flex items-center justify-center bg-white px-4 py-10 sm:px-8">
        <div className="w-full max-w-md animate-slide-up">
          <Logo className="mb-10 block lg:hidden" />
          {children}
        </div>
      </main>
    </div>
  );
}
