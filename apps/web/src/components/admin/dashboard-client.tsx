'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/admin-api';
import {
  ContentSummary,
  ContentTypeSummary,
  ProjectSummary,
  RoleSummary,
  SectionSummary,
} from '@/lib/admin-types';
import { ResourceCard } from './resource-card';
import { ResourceSection } from './resource-section';
import { ResourceTable } from './resource-table';

type DashboardPayload = {
  projects: ProjectSummary[];
  roles: RoleSummary[];
  sections: SectionSummary[];
  contentTypes: ContentTypeSummary[];
  contentItems: ContentSummary[];
};

export function DashboardClient() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [projects, roles, sections, contentTypes, contentItems] =
          await Promise.all([
            apiRequest<ProjectSummary[]>('/projects'),
            apiRequest<RoleSummary[]>('/roles'),
            apiRequest<SectionSummary[]>('/sections'),
            apiRequest<ContentTypeSummary[]>('/content-types'),
            apiRequest<ContentSummary[]>('/content'),
          ]);

        setData({ projects, roles, sections, contentTypes, contentItems });
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Nao foi possivel carregar o dashboard.',
        );
      }
    }

    void load();
  }, []);

  if (error) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-3xl border border-[#d9cbb6] bg-white p-6 text-sm text-slate-600 shadow-sm">
        Carregando indicadores e modulos do CMS...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
        <ResourceCard
          title="Projetos"
          description="Bases de portal ativas para futuras implantacoes."
          value={String(data.projects.length)}
        />
        <ResourceCard
          title="Perfis"
          description="Papéis, permissões e governança administrativa."
          value={String(data.roles.length)}
        />
        <ResourceCard
          title="Secoes"
          description="Mapa editorial e arvore de navegacao publicada."
          value={String(data.sections.length)}
        />
        <ResourceCard
          title="Tipos"
          description="Modelos de conteudo que estruturam o editor."
          value={String(data.contentTypes.length)}
        />
        <ResourceCard
          title="Conteudos"
          description="Itens editoriais em rascunho, revisao ou publicados."
          value={String(data.contentItems.length)}
        />
      </div>

      <ResourceSection
        description="Visao resumida dos tipos de conteudo e do pipeline editorial que ja existem na API."
        eyebrow="Panorama"
        title="Ultimos conteudos"
      >
        <ResourceTable
          columns={[
            {
              key: 'title',
              header: 'Titulo',
              render: (item: ContentSummary) => (
                <div>
                  <p className="font-semibold text-brand-ink">{item.title}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">
                    /{item.slug}
                  </p>
                </div>
              ),
            },
            {
              key: 'type',
              header: 'Tipo',
              render: (item: ContentSummary) => item.contentType.name,
            },
            {
              key: 'status',
              header: 'Status',
              render: (item: ContentSummary) => item.status,
            },
            {
              key: 'sections',
              header: 'Secoes',
              render: (item: ContentSummary) =>
                item.sections
                  .map((section: ContentSummary['sections'][number]) => section.section.name)
                  .join(', ') || 'Sem secao',
            },
          ]}
          emptyMessage="Nenhum conteudo encontrado na API ainda."
          items={data.contentItems.slice(0, 8)}
        />
      </ResourceSection>
    </div>
  );
}
