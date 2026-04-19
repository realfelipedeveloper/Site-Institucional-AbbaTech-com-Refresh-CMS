import { notFound } from 'next/navigation';
import { ContentCard } from '@/components/portal/content-card';
import { portalPath } from '@/lib/platform-paths';
import { getPublicLanding } from '@/lib/public-api';

export const dynamic = 'force-dynamic';

export default async function ProjectLandingPage({
  params,
}: {
  params: Promise<{ projectCode: string }>;
}) {
  const { projectCode } = await params;

  try {
    const landing = await getPublicLanding(projectCode);

    return (
      <div className="mx-auto max-w-6xl px-6 py-16">
        <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-teal">
              Portal Publico
            </p>
            <h1 className="mt-4 text-5xl font-black leading-tight text-brand-ink">
              {landing.project.publicTitle ?? landing.project.name}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700">
              {landing.project.defaultSeoDescription ??
                'Este projeto já consome conteúdos publicados pela API pública da plataforma.'}
            </p>
          </div>

          <div className="rounded-[2rem] border border-[#d9cbb6] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-black text-brand-ink">Destaques editoriais</h2>
            <ul className="mt-4 space-y-4 text-sm text-slate-700">
              {landing.featuredContent.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <span className="font-semibold text-brand-ink">{item.title}</span>
                  <div className="mt-1 text-slate-500">
                    {item.summary ?? item.excerpt ?? 'Conteudo destacado publicado.'}
                  </div>
                </li>
              ))}
            </ul>
            <a
              className="mt-6 inline-flex rounded-2xl border border-[#d9cbb6] px-4 py-2 text-sm font-semibold text-brand-ink hover:border-brand-teal"
              href={portalPath(`/${projectCode}/forms/contato`)}
            >
              Abrir formulario publico
            </a>
          </div>
        </section>

        <section className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-teal">
                Publicado
              </p>
              <h2 className="mt-2 text-3xl font-black text-brand-ink">Ultimos conteudos</h2>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {landing.latestContent.map((content) => (
              <ContentCard key={content.id} content={content} projectCode={projectCode} />
            ))}
          </div>
        </section>
      </div>
    );
  } catch {
    notFound();
  }
}
