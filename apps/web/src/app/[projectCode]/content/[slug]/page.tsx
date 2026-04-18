import { notFound } from 'next/navigation';
import { getPublicAssetUrl, getPublicContent } from '@/lib/public-api';

export const dynamic = 'force-dynamic';

export default async function ContentPage({
  params,
}: {
  params: Promise<{ projectCode: string; slug: string }>;
}) {
  const { projectCode, slug } = await params;

  try {
    const content = await getPublicContent(projectCode, slug);

    return (
      <article className="mx-auto max-w-4xl px-6 py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-teal">
          {content.contentType.name}
        </p>
        <h1 className="mt-4 text-5xl font-black leading-tight text-brand-ink">
          {content.title}
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-700">
          {content.summary ?? content.excerpt ?? 'Conteudo institucional publicado na plataforma.'}
        </p>

        {content.featuredMedia ? (
          <img
            alt={content.featuredMedia.altText ?? content.featuredMedia.originalName}
            className="mt-10 h-[420px] w-full rounded-[2rem] object-cover"
            src={getPublicAssetUrl(content.featuredMedia.storagePath)}
          />
        ) : null}

        <div className="mt-10 rounded-[2rem] border border-[#d9cbb6] bg-white p-8 shadow-sm">
          <div className="flex flex-wrap gap-3 text-xs uppercase tracking-[0.2em] text-slate-500">
            <span>
              Publicado:{' '}
              {content.publishedAt
                ? new Date(content.publishedAt).toLocaleDateString('pt-BR')
                : 'sem data'}
            </span>
            <span>
              Secao:{' '}
              {content.sections.find((item) => item.isPrimary)?.section.name ??
                content.sections[0]?.section.name ??
                'Nao definida'}
            </span>
          </div>

          <div className="prose mt-8 max-w-none prose-headings:text-brand-ink prose-p:text-slate-700">
            {(content.body ?? '').split('\n').filter(Boolean).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </article>
    );
  } catch {
    notFound();
  }
}
