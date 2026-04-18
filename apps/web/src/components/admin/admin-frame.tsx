'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { clearAdminSession, getAdminSession } from '@/lib/admin-session';
import { AdminSessionUser } from '@/lib/admin-types';

type AdminFrameProps = {
  children: ReactNode;
};

const navigationItems = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/users', label: 'Usuarios' },
  { href: '/admin/roles', label: 'Perfis e RBAC' },
  { href: '/admin/sections', label: 'Secoes' },
  { href: '/admin/content-types', label: 'Tipos de conteudo' },
  { href: '/admin/media', label: 'Midia' },
  { href: '/admin/content', label: 'Conteudo' },
  { href: '/admin/forms', label: 'Formularios' },
];

export function AdminFrame({ children }: AdminFrameProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AdminSessionUser | null>(null);

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    const session = getAdminSession();

    if (isLoginPage) {
      if (session) {
        router.replace('/admin');
      } else {
        setReady(true);
      }
      return;
    }

    if (!session) {
      router.replace('/admin/login');
      return;
    }

    setUser(session.user);
    setReady(true);
  }, [isLoginPage, router]);

  const subtitle = useMemo(() => {
    if (!user) {
      return 'CMS';
    }

    return `${user.projectCode.toUpperCase()} • ${user.roles.join(', ') || 'sem perfil'}`;
  }, [user]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f0e8]">
        <div className="rounded-2xl border border-[#ded4c6] bg-white px-6 py-4 text-sm text-slate-600 shadow-sm">
          Carregando area administrativa...
        </div>
      </div>
    );
  }

  if (isLoginPage) {
    return children;
  }

  return (
    <div className="min-h-screen bg-[#f5f0e8] text-brand-ink">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="border-r border-[#d9cbb6] bg-[#143c3b] px-6 py-8 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#91d9cf]">
            Portal Refresh
          </p>
          <h1 className="mt-3 text-2xl font-black">Admin Console</h1>
          <p className="mt-2 text-sm text-[#d8ebe8]">{subtitle}</p>

          <nav className="mt-10 space-y-2">
            {navigationItems.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? 'bg-[#f3b861] text-[#143c3b]'
                      : 'bg-white/5 text-white hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-[#d8ebe8]">
            <p className="font-semibold text-white">Estado atual</p>
            <p className="mt-2 leading-6">
              Esta fundacao ja conversa com a API real e serve como base do CMS multi-projeto.
            </p>
          </div>

          <button
            className="mt-6 w-full rounded-2xl border border-white/15 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            onClick={() => {
              clearAdminSession();
              router.replace('/admin/login');
            }}
            type="button"
          >
            Sair
          </button>
        </aside>

        <main className="px-6 py-8 md:px-10">{children}</main>
      </div>
    </div>
  );
}
