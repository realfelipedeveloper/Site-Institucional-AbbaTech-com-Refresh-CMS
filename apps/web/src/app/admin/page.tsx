import { DashboardClient } from '@/components/admin/dashboard-client';

export default function AdminPage() {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#1e7f74]">
          Operacao
        </p>
        <h1 className="mt-3 text-4xl font-black text-brand-ink">Dashboard do CMS</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Esta area já usa a base real da API para apoiar a evolução do novo produto
          multi-projeto. O foco agora é tornar gestão editorial e governança visíveis.
        </p>
      </header>

      <DashboardClient />
    </div>
  );
}
