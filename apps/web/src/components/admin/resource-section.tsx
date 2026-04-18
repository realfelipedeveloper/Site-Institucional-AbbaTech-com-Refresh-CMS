'use client';

import { ReactNode } from 'react';

type ResourceSectionProps = {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
};

export function ResourceSection({
  eyebrow,
  title,
  description,
  action,
  children,
}: ResourceSectionProps) {
  return (
    <section className="rounded-[2rem] border border-[#d9cbb6] bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 border-b border-[#ece2d4] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#1e7f74]">
            {eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-black text-brand-ink">{title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{description}</p>
        </div>
        {action}
      </div>

      <div className="mt-6">{children}</div>
    </section>
  );
}
