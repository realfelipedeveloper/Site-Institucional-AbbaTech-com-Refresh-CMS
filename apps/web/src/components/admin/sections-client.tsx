'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '@/lib/admin-api';
import { ProjectSummary, SectionSummary } from '@/lib/admin-types';
import { ResourceSection } from './resource-section';
import { ResourceTable } from './resource-table';

type SectionFormState = {
  projectId: string;
  parentId: string;
  name: string;
  primarySlug: string;
  title: string;
  description: string;
  menuLabel: string;
  sortOrder: string;
  showInMenu: boolean;
  isPublic: boolean;
};

const initialFormState: SectionFormState = {
  projectId: '',
  parentId: '',
  name: '',
  primarySlug: '',
  title: '',
  description: '',
  menuLabel: '',
  sortOrder: '0',
  showInMenu: true,
  isPublic: true,
};

export function SectionsClient() {
  const [items, setItems] = useState<SectionSummary[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [form, setForm] = useState<SectionFormState>(initialFormState);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const parentOptions = useMemo(
    () => items.filter((item) => item.projectId === form.projectId),
    [form.projectId, items],
  );

  useEffect(() => {
    async function load() {
      try {
        const [sectionsResponse, projectsResponse] = await Promise.all([
          apiRequest<SectionSummary[]>('/sections'),
          apiRequest<ProjectSummary[]>('/projects'),
        ]);

        setItems(sectionsResponse);
        setProjects(projectsResponse);
        setForm((current) => ({
          ...current,
          projectId: current.projectId || projectsResponse[0]?.id || '',
        }));
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Nao foi possivel carregar as secoes.',
        );
      }
    }

    void load();
  }, []);

  async function reloadSections() {
    const sectionsResponse = await apiRequest<SectionSummary[]>('/sections');
    setItems(sectionsResponse);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      await apiRequest('/sections', {
        method: 'POST',
        body: JSON.stringify({
          projectId: form.projectId,
          parentId: form.parentId || undefined,
          name: form.name,
          primarySlug: form.primarySlug,
          title: form.title || undefined,
          description: form.description || undefined,
          menuLabel: form.menuLabel || undefined,
          sortOrder: Number(form.sortOrder),
          showInMenu: form.showInMenu,
          isPublic: form.isPublic,
        }),
      });

      await reloadSections();
      setForm({
        ...initialFormState,
        projectId: form.projectId,
      });
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : 'Nao foi possivel cadastrar a secao.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <ResourceSection
        description="Secoes estruturam a navegacao, os slugs amigaveis e o escopo administrativo do portal."
        eyebrow="Estrutura"
        title="Nova secao"
      >
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Projeto</span>
            <select
              className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  projectId: event.target.value,
                  parentId: '',
                }))
              }
              value={form.projectId}
            >
              <option value="">Selecione um projeto</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name} ({project.code})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Secao pai</span>
            <select
              className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
              onChange={(event) =>
                setForm((current) => ({ ...current, parentId: event.target.value }))
              }
              value={form.parentId}
            >
              <option value="">Sem pai</option>
              {parentOptions.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Nome</span>
            <input
              className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Ex: Noticias"
              value={form.name}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Slug principal</span>
            <input
              className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
              onChange={(event) =>
                setForm((current) => ({ ...current, primarySlug: event.target.value }))
              }
              placeholder="noticias"
              value={form.primarySlug}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Titulo editorial</span>
            <input
              className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              placeholder="Noticias e atualizacoes"
              value={form.title}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Rotulo de menu</span>
            <input
              className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
              onChange={(event) =>
                setForm((current) => ({ ...current, menuLabel: event.target.value }))
              }
              placeholder="Noticias"
              value={form.menuLabel}
            />
          </label>

          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-medium text-slate-700">Descricao</span>
            <textarea
              className="min-h-28 w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              placeholder="Resumo editorial da secao"
              value={form.description}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Ordem</span>
            <input
              className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
              onChange={(event) =>
                setForm((current) => ({ ...current, sortOrder: event.target.value }))
              }
              type="number"
              value={form.sortOrder}
            />
          </label>

          <div className="flex flex-col justify-end gap-3 rounded-2xl border border-[#ece2d4] bg-[#faf6f0] px-4 py-3">
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <input
                checked={form.showInMenu}
                onChange={(event) =>
                  setForm((current) => ({ ...current, showInMenu: event.target.checked }))
                }
                type="checkbox"
              />
              Exibir no menu
            </label>
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <input
                checked={form.isPublic}
                onChange={(event) =>
                  setForm((current) => ({ ...current, isPublic: event.target.checked }))
                }
                type="checkbox"
              />
              Secao publica
            </label>
          </div>

          {formError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 md:col-span-2">
              {formError}
            </div>
          ) : null}

          <div className="md:col-span-2">
            <button
              className="rounded-2xl bg-brand-teal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-ink disabled:opacity-70"
              disabled={submitting || !form.projectId}
              type="submit"
            >
              {submitting ? 'Salvando secao...' : 'Cadastrar secao'}
            </button>
          </div>
        </form>
      </ResourceSection>

      <ResourceSection
        description="Secoes existentes no projeto, com visibilidade de menu e slug principal."
        eyebrow="Estrutura"
        title="Mapa de secoes"
      >
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          <ResourceTable
            columns={[
              {
                key: 'section',
                header: 'Secao',
                render: (item: SectionSummary) => (
                  <div>
                    <p className="font-semibold text-brand-ink">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.title ?? 'Sem titulo editorial'}
                    </p>
                  </div>
                ),
              },
              {
                key: 'slug',
                header: 'Slug principal',
                render: (item: SectionSummary) =>
                  item.slugs.find((slug: SectionSummary['slugs'][number]) => slug.isPrimary)?.slug ??
                  'Sem slug',
              },
              {
                key: 'menu',
                header: 'Menu',
                render: (item: SectionSummary) =>
                  item.showInMenu ? 'Visivel no menu' : 'Oculta do menu',
              },
              {
                key: 'public',
                header: 'Publica',
                render: (item: SectionSummary) => (item.isPublic ? 'Sim' : 'Nao'),
              },
            ]}
            emptyMessage="Nenhuma secao encontrada."
            items={items}
          />
        )}
      </ResourceSection>
    </div>
  );
}
