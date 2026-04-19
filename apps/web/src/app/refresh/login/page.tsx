import { LoginForm } from '@/components/admin/login-form';

export default function RefreshLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f0e8] px-6">
      <div className="w-full max-w-md rounded-3xl border border-[#d9cbb6] bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-teal">
          Refresh Access
        </p>
        <h1 className="mt-3 text-3xl font-bold">Entrar no Refresh</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Use o codigo do projeto e um usuario ativo para entrar no painel editorial da plataforma.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
