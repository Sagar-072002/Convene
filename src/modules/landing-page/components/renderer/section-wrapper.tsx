import type { ReactNode } from "react";

interface SectionWrapperProps {
  title: string;
  children: ReactNode;
}

export function SectionWrapper({ title, children }: SectionWrapperProps) {
  return (
    <section className="py-8">
      <h2 className="mb-4 border-l-4 border-[var(--brand)] pl-3 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}
