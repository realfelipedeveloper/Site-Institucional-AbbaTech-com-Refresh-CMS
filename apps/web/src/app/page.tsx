import Link from 'next/link';
import { DEFAULT_PROJECT_CODE, getPublicApiOrigin, portalPath } from '@/lib/platform-paths';
import { refreshRoutes } from '@/lib/refresh-paths';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(30,127,116,0.12),_transparent_40%),linear-gradient(180deg,_#f7f1e8_0%,_#f3ecdf_100%)]">
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-brand-teal">
              Portal + Refresh
            </p>
            <h1 className="max-w-3xl text-5xl font-black leading-tight">
              Fundacao inicial da nova plataforma editorial reutilizavel.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700">
              Esta aplicacao serve como base para os futuros portais institucionais e seus
              paineis Refresh, derivada da analise do legado mas desacoplada dele.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                className="rounded-2xl bg-brand-teal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-ink"
                href={refreshRoutes.login}
              >
                Entrar no Refresh
              </Link>
              <a
                className="rounded-2xl border border-[#d9cbb6] bg-white px-5 py-3 text-sm font-semibold text-brand-ink hover:border-brand-teal"
                href={`${getPublicApiOrigin()}/api/health`}
              >
                Ver healthcheck da API
              </a>
              <a
                className="rounded-2xl border border-[#d9cbb6] bg-white px-5 py-3 text-sm font-semibold text-brand-ink hover:border-brand-teal"
                href={portalPath(`/${DEFAULT_PROJECT_CODE}`)}
              >
                Abrir portal publico
              </a>
            </div>
          </div>
          <div className="rounded-[2rem] border border-[#d9cbb6] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold">Proximos marcos</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              <li>Media e upload seguro</li>
              <li>Formularios transacionais</li>
              <li>Telas CRUD do Refresh</li>
              <li>Portal publico com consumo editorial</li>
              <li>Observabilidade e CI/CD</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
