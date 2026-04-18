'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/admin-api';
import { RoleSummary } from '@/lib/admin-types';
import { ResourceSection } from './resource-section';
import { ResourceTable } from './resource-table';

export function RolesClient() {
  const [items, setItems] = useState<RoleSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const response = await apiRequest<RoleSummary[]>('/roles');
        setItems(response);
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Nao foi possivel carregar os perfis.',
        );
      }
    }

    void load();
  }, []);

  return (
    <ResourceSection
      description="Perfis agora concentram permissões agregadas, usuários vinculados e escopos por seção."
      eyebrow="Governanca"
      title="Perfis e RBAC"
    >
      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : (
        <ResourceTable
          columns={[
            {
              key: 'role',
              header: 'Perfil',
              render: (item: RoleSummary) => (
                <div>
                  <p className="font-semibold text-brand-ink">{item.name}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">
                    {item.code}
                  </p>
                </div>
              ),
            },
            {
              key: 'permissions',
              header: 'Permissoes',
              render: (item: RoleSummary) =>
                (item.permissions ?? [])
                  .map((permission: RoleSummary['permissions'][number]) => permission.permission.code)
                  .join(', ') ||
                'Sem permissao',
            },
            {
              key: 'users',
              header: 'Usuarios',
              render: (item: RoleSummary) =>
                (item.users ?? [])
                  .map((entry: RoleSummary['users'][number]) => entry.user.email)
                  .join(', ') || 'Sem usuarios',
            },
            {
              key: 'scopes',
              header: 'Escopos de secao',
              render: (item: RoleSummary) => {
                const sectionScopes = item.sectionScopes ?? [];
                return sectionScopes.length
                  ? `${sectionScopes.length} secoes configuradas`
                  : 'Sem escopo';
              },
            },
          ]}
          emptyMessage="Nenhum perfil encontrado."
          items={items}
        />
      )}
    </ResourceSection>
  );
}
