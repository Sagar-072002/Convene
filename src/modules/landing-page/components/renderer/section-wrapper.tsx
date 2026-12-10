import type { ReactNode } from "react";

interface SectionWrapperProps {
  title: string;
  children: ReactNode;
}

export function SectionWrapper({ title, children }: SectionWrapperProps) {
  return (
    <section className="py-10">
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      <span className="mb-6 mt-3 block h-0.5 w-10 bg-[var(--brand)]" aria-hidden="true" />
      {children}
    </section>
  );
}
