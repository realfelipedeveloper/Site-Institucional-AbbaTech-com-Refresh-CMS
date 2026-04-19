import { DashboardClient } from '@/components/admin/dashboard-client';

export default function RefreshPage() {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#1e7f74]">
          Operacao
        </p>
        <h1 className="mt-3 text-4xl font-black text-brand-ink">Dashboard do Refresh</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Esta area ja usa a base real da API para apoiar a evolucao do produto
          multi-projeto. O foco agora e tornar gestao editorial e governanca visiveis.
        </p>
      </header>

      <DashboardClient />
    </div>
  );
}
