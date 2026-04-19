'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginRequest } from '@/lib/admin-api';
import { DEFAULT_PROJECT_CODE } from '@/lib/platform-paths';
import { setAdminSession } from '@/lib/admin-session';
import { refreshRoutes } from '@/lib/refresh-paths';

export function LoginForm() {
  const router = useRouter();
  const [projectCode, setProjectCode] = useState(DEFAULT_PROJECT_CODE);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const session = await loginRequest({
        projectCode,
        identifier,
        password,
      });

      setAdminSession(session);
      router.replace(refreshRoutes.dashboard);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Nao foi possivel autenticar no Refresh.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
      <div>
        <label className="mb-2 block text-sm font-medium">Projeto</label>
        <input
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none ring-0 focus:border-brand-teal"
          onChange={(event) => setProjectCode(event.target.value)}
          placeholder={`ex: ${DEFAULT_PROJECT_CODE}`}
          type="text"
          value={projectCode}
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">E-mail ou usuario</label>
        <input
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none ring-0 focus:border-brand-teal"
          onChange={(event) => setIdentifier(event.target.value)}
          placeholder="voce@dominio.com"
          type="text"
          value={identifier}
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Senha</label>
        <input
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none ring-0 focus:border-brand-teal"
          onChange={(event) => setPassword(event.target.value)}
          placeholder="********"
          type="password"
          value={password}
        />
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <button
        className="w-full rounded-xl bg-brand-teal px-4 py-3 font-semibold text-white transition hover:bg-brand-ink disabled:cursor-not-allowed disabled:opacity-70"
        disabled={submitting}
        type="submit"
      >
        {submitting ? 'Entrando...' : 'Entrar'}
      </button>
    </form>
  );
}
