'use client';

type ResourceCardProps = {
  title: string;
  description: string;
  value: string;
};

export function ResourceCard({ title, description, value }: ResourceCardProps) {
  return (
    <div className="rounded-3xl border border-[#d9cbb6] bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#1e7f74]">
        {title}
      </p>
      <p className="mt-4 text-4xl font-black text-brand-ink">{value}</p>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}
