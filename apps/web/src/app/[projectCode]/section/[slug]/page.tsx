import { notFound } from 'next/navigation';
import { ContentCard } from '@/components/portal/content-card';
import { getPublicSection } from '@/lib/public-api';

export const dynamic = 'force-dynamic';

export default async function SectionPage({
  params,
}: {
  params: Promise<{ projectCode: string; slug: string }>;
}) {
  const { projectCode, slug } = await params;

  try {
    const payload = await getPublicSection(projectCode, slug);

    return (
      <div className="mx-auto max-w-6xl px-6 py-16">
        <section className="rounded-[2rem] border border-[#d9cbb6] bg-white p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-teal">
            Secao
          </p>
          <h1 className="mt-3 text-4xl font-black text-brand-ink">
            {payload.section.title ?? payload.section.name}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700">
            {payload.section.description ?? 'Conteudos publicados nesta secao.'}
          </p>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-3">
          {payload.section.contentLinks.map((item) => (
            <ContentCard
              key={item.contentItem.id}
              content={item.contentItem}
              projectCode={projectCode}
            />
          ))}
        </section>
      </div>
    );
  } catch {
    notFound();
  }
}
