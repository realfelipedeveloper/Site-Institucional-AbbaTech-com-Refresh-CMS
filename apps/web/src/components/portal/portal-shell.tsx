import Link from 'next/link';
import type { ReactNode } from 'react';
import { portalPath } from '@/lib/platform-paths';
import { PublicNavigationResponse } from '@/lib/public-types';

type PortalShellProps = {
  projectCode: string;
  navigation: PublicNavigationResponse;
  children: ReactNode;
};

export function PortalShell({
  projectCode,
  navigation,
  children,
}: PortalShellProps) {
  const title =
    navigation.project.publicTitle ?? navigation.project.defaultSeoTitle ?? navigation.project.name;

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,_#f6f2ea_0%,_#efe5d7_100%)] text-brand-ink">
      <header className="border-b border-[#ddcfbb] bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-teal">
              {projectCode}
            </p>
            <Link
              href={portalPath(`/${projectCode}`)}
              className="mt-2 block text-3xl font-black text-brand-ink"
            >
              {title}
            </Link>
          </div>

          <nav className="flex flex-wrap gap-3">
            {navigation.sections.map((section) => {
              const primarySlug =
                section.slugs.find((item) => item.isPrimary)?.slug ?? section.slugs[0]?.slug;
              const children = section.children ?? [];

              if (!children.length) {
                return (
                  <Link
                    key={section.id}
                    href={portalPath(`/${projectCode}/section/${primarySlug}`)}
                    className="rounded-2xl border border-[#d9cbb6] bg-white px-4 py-2 text-sm font-semibold text-brand-ink transition hover:border-brand-teal"
                  >
                    {section.menuLabel ?? section.name}
                  </Link>
                );
              }

              return (
                <div key={section.id} className="group relative">
                  <Link
                    href={portalPath(`/${projectCode}/section/${primarySlug}`)}
                    className="flex rounded-2xl border border-[#d9cbb6] bg-white px-4 py-2 text-sm font-semibold text-brand-ink transition hover:border-brand-teal"
                  >
                    <span>{section.menuLabel ?? section.name}</span>
                    <span className="ml-2 text-xs text-slate-500">▼</span>
                  </Link>

                  <div className="invisible absolute right-0 top-full z-20 mt-2 min-w-56 rounded-2xl border border-[#d9cbb6] bg-white p-2 opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100">
                    {children.map((child) => {
                      const childSlug =
                        child.slugs.find((item) => item.isPrimary)?.slug ??
                        child.slugs[0]?.slug;

                      return (
                        <Link
                          key={child.id}
                          href={portalPath(`/${projectCode}/section/${childSlug}`)}
                          className="block rounded-xl px-3 py-2 text-sm font-medium text-brand-ink transition hover:bg-[#eef8f6] hover:text-[#0f5d59]"
                        >
                          {child.menuLabel ?? child.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      <main>{children}</main>

      <footer className="border-t border-[#ddcfbb] bg-[#143c3b] text-white">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <p className="text-sm text-[#d5ece9]">
            Portal gerado pela nova plataforma editorial reutilizavel.
          </p>
        </div>
      </footer>
    </div>
  );
}
