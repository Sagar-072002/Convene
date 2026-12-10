import { Check } from "lucide-react";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const STEPS = [
  { title: "Create your event", text: "Name, date, venue and a banner." },
  { title: "Build the landing page", text: "Add a schedule, speakers, FAQs and your brand color." },
  { title: "Set up the registration form", text: "Ask only what you need." },
  { title: "Add ticket categories", text: "Set seats per category and a registration window." },
  { title: "Publish and share", text: "Send the link. Check people in with QR tickets on the day." },
];

/** Shown to organizations that have not created an event yet. */
export function OnboardingChecklist() {
  return (
    <Card className="overflow-hidden">
      <div className="grid md:grid-cols-[1fr_1.2fr]">
        <div className="border-b border-stone-200 bg-brand-900 p-7 text-white md:border-b-0 md:border-r">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-300">Get started</p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight">Your first event is five steps away.</h2>
          <p className="mt-3 text-sm text-brand-100">Most organizers go from nothing to a published page in under fifteen minutes.</p>
          <Link href="/dashboard/events/new" className={buttonClasses({ className: "mt-6 bg-white !text-brand-900 hover:!bg-brand-50" })}>
            Create your first event
          </Link>
        </div>
        <ol className="divide-y divide-stone-100">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-4 p-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-stone-300 font-display text-sm font-semibold text-stone-600" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-semibold text-stone-900">{step.title}</p>
                <p className="text-xs text-stone-500">{step.text}</p>
              </div>
              <Check className="ml-auto size-4 shrink-0 text-stone-200" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}
