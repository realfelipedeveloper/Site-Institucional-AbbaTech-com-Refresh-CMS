'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '@/lib/admin-api';
import { getPublicApiOrigin } from '@/lib/platform-paths';
import {
  ContentDetail,
  ContentSummary,
  ContentTypeSummary,
  ContentVersionSummary,
  MediaSummary,
  ProjectSummary,
  SectionSummary,
} from '@/lib/admin-types';
import { ResourceSection } from './resource-section';
import { ResourceTable } from './resource-table';

type ContentFormState = {
  projectId: string;
  contentTypeId: string;
  sectionIds: string[];
  primarySectionId: string;
  featuredMediaId: string;
  status: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  excerpt: string;
  seoTitle: string;
  seoDescription: string;
  customFieldsJson: string;
  publishedAt: string;
  startsAt: string;
  expiresAt: string;
  isFeatured: boolean;
};

const initialContentFormState: ContentFormState = {
  projectId: '',
  contentTypeId: '',
  sectionIds: [],
  primarySectionId: '',
  featuredMediaId: '',
  status: 'draft',
  title: '',
  slug: '',
  summary: '',
  body: '',
  excerpt: '',
  seoTitle: '',
  seoDescription: '',
  customFieldsJson: '{\n  \n}',
  publishedAt: '',
  startsAt: '',
  expiresAt: '',
  isFeatured: false,
};

const contentStatusOptions = ['draft', 'in_review', 'published', 'expired', 'archived'] as const;

export function ContentClient() {
  const [items, setItems] = useState<ContentSummary[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [sections, setSections] = useState<SectionSummary[]>([]);
  const [contentTypes, setContentTypes] = useState<ContentTypeSummary[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaSummary[]>([]);
  const [versions, setVersions] = useState<ContentVersionSummary[]>([]);
  const [selectedContentId, setSelectedContentId] = useState<string | null>(null);
  const [form, setForm] = useState<ContentFormState>(initialContentFormState);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loadingSelection, setLoadingSelection] = useState(false);
  const [savingStatus, setSavingStatus] = useState<string | null>(null);

  const projectSections = useMemo(
    () => sections.filter((section) => section.projectId === form.projectId),
    [form.projectId, sections],
  );

  const projectContentTypes = useMemo(
    () => contentTypes.filter((contentType) => contentType.projectId === form.projectId),
    [contentTypes, form.projectId],
  );

  const projectMedia = useMemo(
    () => mediaItems.filter((mediaItem) => mediaItem.projectId === form.projectId),
    [form.projectId, mediaItems],
  );

  useEffect(() => {
    async function load() {
      try {
        const [
          contentResponse,
          projectsResponse,
          sectionsResponse,
          contentTypesResponse,
          mediaResponse,
        ] = await Promise.all([
          apiRequest<ContentSummary[]>('/content'),
          apiRequest<ProjectSummary[]>('/projects'),
          apiRequest<SectionSummary[]>('/sections'),
          apiRequest<ContentTypeSummary[]>('/content-types'),
          apiRequest<MediaSummary[]>('/media'),
        ]);

        const defaultProjectId = projectsResponse[0]?.id ?? '';
        const defaultContentTypeId =
          contentTypesResponse.find((item) => item.projectId === defaultProjectId)?.id ?? '';

        setItems(contentResponse);
        setProjects(projectsResponse);
        setSections(sectionsResponse);
        setContentTypes(contentTypesResponse);
        setMediaItems(mediaResponse);
        setForm((current) => ({
          ...current,
          projectId: current.projectId || defaultProjectId,
          contentTypeId: current.contentTypeId || defaultContentTypeId,
        }));
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Nao foi possivel carregar os conteudos.',
        );
      }
    }

    void load();
  }, []);

  async function reloadContent() {
    const [contentResponse, mediaResponse] = await Promise.all([
      apiRequest<ContentSummary[]>('/content'),
      apiRequest<MediaSummary[]>('/media'),
    ]);
    setItems(contentResponse);
    setMediaItems(mediaResponse);
  }

  async function loadContentForEditing(contentId: string) {
    setLoadingSelection(true);
    setFormError(null);

    try {
      const [content, contentVersions] = await Promise.all([
        apiRequest<ContentDetail>(`/content/${contentId}`),
        apiRequest<ContentVersionSummary[]>(`/content/${contentId}/versions`),
      ]);

      setSelectedContentId(contentId);
      setVersions(contentVersions);
      setForm({
        projectId: content.projectId,
        contentTypeId: content.contentType.id,
        sectionIds: content.sections.map((section) => section.sectionId),
        primarySectionId:
          content.sections.find((section) => section.isPrimary)?.sectionId ?? '',
        featuredMediaId: content.featuredMediaId ?? '',
        status: content.status,
        title: content.title,
        slug: content.slug,
        summary: content.summary ?? '',
        body: content.body ?? '',
        excerpt: content.excerpt ?? '',
        seoTitle: content.seoTitle ?? '',
        seoDescription: content.seoDescription ?? '',
        customFieldsJson: JSON.stringify(content.customFieldsJson ?? {}, null, 2),
        publishedAt: toDateTimeLocal(content.publishedAt),
        startsAt: toDateTimeLocal(content.startsAt ?? null),
        expiresAt: toDateTimeLocal(content.expiresAt ?? null),
        isFeatured: content.isFeatured ?? false,
      });
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : 'Nao foi possivel carregar o conteudo para edicao.',
      );
    } finally {
      setLoadingSelection(false);
    }
  }

  function resetEditor(projectId?: string) {
    const effectiveProjectId = projectId ?? form.projectId;
    setSelectedContentId(null);
    setVersions([]);
    setForm({
      ...initialContentFormState,
      projectId: effectiveProjectId,
      contentTypeId:
        contentTypes.find((item) => item.projectId === effectiveProjectId)?.id ?? '',
    });
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      const customFieldsJson = form.customFieldsJson.trim()
        ? (JSON.parse(form.customFieldsJson) as Record<string, unknown>)
        : {};

      const payload = {
        projectId: form.projectId,
        contentTypeId: form.contentTypeId,
        sectionIds: form.sectionIds,
        primarySectionId: form.primarySectionId || undefined,
        featuredMediaId: form.featuredMediaId || undefined,
        status: form.status,
        title: form.title,
        slug: form.slug,
        summary: form.summary || undefined,
        body: form.body || undefined,
        excerpt: form.excerpt || undefined,
        seoTitle: form.seoTitle || undefined,
        seoDescription: form.seoDescription || undefined,
        customFieldsJson,
        publishedAt: form.publishedAt || undefined,
        startsAt: form.startsAt || undefined,
        expiresAt: form.expiresAt || undefined,
        isFeatured: form.isFeatured,
      };

      if (selectedContentId) {
        await apiRequest(`/content/${selectedContentId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/content', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      await reloadContent();

      if (selectedContentId) {
        await loadContentForEditing(selectedContentId);
      } else {
        resetEditor(form.projectId);
      }
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : 'Nao foi possivel salvar o conteudo.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusUpdate(nextStatus: string) {
    if (!selectedContentId) {
      return;
    }

    setSavingStatus(nextStatus);
    setFormError(null);

    try {
      await apiRequest(`/content/${selectedContentId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus,
          publishedAt: form.publishedAt || undefined,
          startsAt: form.startsAt || undefined,
          expiresAt: form.expiresAt || undefined,
        }),
      });

      await reloadContent();
      await loadContentForEditing(selectedContentId);
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : 'Nao foi possivel alterar o status do conteudo.',
      );
    } finally {
      setSavingStatus(null);
    }
  }

  return (
    <div className="space-y-8">
      <ResourceSection
        description={
          selectedContentId
            ? 'Edite o item selecionado, ajuste status e acompanhe as versões geradas pela API.'
            : 'Cadastro editorial inicial com vínculos reais entre projeto, tipo, seção, status e metadados.'
        }
        eyebrow="Editorial"
        title={selectedContentId ? 'Editar conteudo' : 'Novo conteudo'}
        action={
          selectedContentId ? (
            <button
              className="rounded-2xl border border-[#d9cbb6] bg-white px-4 py-2 text-sm font-semibold text-brand-ink hover:border-brand-teal"
              onClick={() => resetEditor(form.projectId)}
              type="button"
            >
              Criar novo
            </button>
          ) : undefined
        }
      >
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Projeto</span>
              <select
                className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                disabled={Boolean(selectedContentId)}
                onChange={(event) => {
                  const nextProjectId = event.target.value;
                  const nextContentTypeId =
                    contentTypes.find((item) => item.projectId === nextProjectId)?.id ?? '';

                  setForm((current) => ({
                    ...current,
                    projectId: nextProjectId,
                    contentTypeId: nextContentTypeId,
                    sectionIds: [],
                    primarySectionId: '',
                    featuredMediaId: '',
                  }));
                }}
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
              <span className="mb-2 block text-sm font-medium text-slate-700">Tipo</span>
              <select
                className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                onChange={(event) =>
                  setForm((current) => ({ ...current, contentTypeId: event.target.value }))
                }
                value={form.contentTypeId}
              >
                <option value="">Selecione um tipo</option>
                {projectContentTypes.map((contentType) => (
                  <option key={contentType.id} value={contentType.id}>
                    {contentType.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Titulo</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                placeholder="Titulo do conteudo"
                value={form.title}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Slug</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
                placeholder="titulo-do-conteudo"
                value={form.slug}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Status</span>
              <select
                className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                value={form.status}
              >
                {contentStatusOptions.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {statusOption}
                  </option>
                ))}
              </select>
            </label>

            <div className="rounded-2xl border border-[#ece2d4] bg-[#faf6f0] px-4 py-3">
              <label className="flex items-center gap-3 text-sm text-slate-700">
                <input
                  checked={form.isFeatured}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, isFeatured: event.target.checked }))
                  }
                  type="checkbox"
                />
                Marcar como destaque
              </label>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Secoes</span>
              <select
                className="min-h-40 w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                multiple
                onChange={(event) => {
                  const sectionIds = Array.from(event.target.selectedOptions, (option) => option.value);

                  setForm((current) => ({
                    ...current,
                    sectionIds,
                    primarySectionId: sectionIds.includes(current.primarySectionId)
                      ? current.primarySectionId
                      : sectionIds[0] ?? '',
                  }));
                }}
                value={form.sectionIds}
              >
                {projectSections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Secao primaria</span>
                <select
                  className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                  onChange={(event) =>
                    setForm((current) => ({ ...current, primarySectionId: event.target.value }))
                  }
                  value={form.primarySectionId}
                >
                  <option value="">Selecione a principal</option>
                  {projectSections
                    .filter((section) => form.sectionIds.includes(section.id))
                    .map((section) => (
                      <option key={section.id} value={section.id}>
                        {section.name}
                      </option>
                    ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Midia destacada</span>
                <select
                  className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                  onChange={(event) =>
                    setForm((current) => ({ ...current, featuredMediaId: event.target.value }))
                  }
                  value={form.featuredMediaId}
                >
                  <option value="">Sem midia destacada</option>
                  {projectMedia.map((mediaItem) => (
                    <option key={mediaItem.id} value={mediaItem.id}>
                      {mediaItem.originalName}
                    </option>
                  ))}
                </select>
              </label>

              {form.featuredMediaId ? (
                <div className="rounded-2xl border border-[#ece2d4] bg-[#faf6f0] p-3">
                  {projectMedia
                    .filter((mediaItem) => mediaItem.id === form.featuredMediaId)
                    .map((mediaItem) => (
                      <img
                        key={mediaItem.id}
                        alt={mediaItem.altText ?? mediaItem.originalName}
                        className="h-40 w-full rounded-2xl object-cover"
                        src={`${getPublicApiOrigin()}${mediaItem.publicUrl}`}
                      />
                    ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Resumo</span>
              <textarea
                className="min-h-24 w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) => setForm((current) => ({ ...current, summary: event.target.value }))}
                placeholder="Resumo curto para listagens"
                value={form.summary}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Excerpt</span>
              <textarea
                className="min-h-24 w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) => setForm((current) => ({ ...current, excerpt: event.target.value }))}
                placeholder="Trecho curto do conteudo"
                value={form.excerpt}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Corpo</span>
            <textarea
              className="min-h-40 w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
              onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
              placeholder="Corpo editorial do conteudo"
              value={form.body}
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">SEO title</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) => setForm((current) => ({ ...current, seoTitle: event.target.value }))}
                placeholder="Titulo para SEO"
                value={form.seoTitle}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">SEO description</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) =>
                  setForm((current) => ({ ...current, seoDescription: event.target.value }))
                }
                placeholder="Descricao para SEO"
                value={form.seoDescription}
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Publicacao</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) =>
                  setForm((current) => ({ ...current, publishedAt: event.target.value }))
                }
                type="datetime-local"
                value={form.publishedAt}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Inicio</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) =>
                  setForm((current) => ({ ...current, startsAt: event.target.value }))
                }
                type="datetime-local"
                value={form.startsAt}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Expiracao</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) =>
                  setForm((current) => ({ ...current, expiresAt: event.target.value }))
                }
                type="datetime-local"
                value={form.expiresAt}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">
              Custom fields JSON
            </span>
            <textarea
              className="min-h-40 w-full rounded-2xl border border-[#d9cbb6] bg-[#102927] px-4 py-3 font-mono text-sm text-[#dcf4ef]"
              onChange={(event) =>
                setForm((current) => ({ ...current, customFieldsJson: event.target.value }))
              }
              spellCheck={false}
              value={form.customFieldsJson}
            />
          </label>

          {formError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {formError}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <button
              className="rounded-2xl bg-brand-teal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-ink disabled:opacity-70"
              disabled={
                submitting ||
                !form.projectId ||
                !form.contentTypeId ||
                !form.title ||
                !form.slug ||
                !form.sectionIds.length ||
                !form.primarySectionId
              }
              type="submit"
            >
              {submitting
                ? selectedContentId
                  ? 'Salvando edicao...'
                  : 'Salvando conteudo...'
                : selectedContentId
                  ? 'Salvar alteracoes'
                  : 'Cadastrar conteudo'}
            </button>

            {selectedContentId ? (
              <>
                <button
                  className="rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm font-semibold text-brand-ink hover:border-brand-teal disabled:opacity-70"
                  disabled={Boolean(savingStatus)}
                  onClick={() => handleStatusUpdate('in_review')}
                  type="button"
                >
                  {savingStatus === 'in_review' ? 'Enviando...' : 'Enviar para revisao'}
                </button>
                <button
                  className="rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-70"
                  disabled={Boolean(savingStatus)}
                  onClick={() => handleStatusUpdate('published')}
                  type="button"
                >
                  {savingStatus === 'published' ? 'Publicando...' : 'Publicar'}
                </button>
                <button
                  className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-70"
                  disabled={Boolean(savingStatus)}
                  onClick={() => handleStatusUpdate('archived')}
                  type="button"
                >
                  {savingStatus === 'archived' ? 'Arquivando...' : 'Arquivar'}
                </button>
              </>
            ) : null}
          </div>
        </form>
      </ResourceSection>

      {selectedContentId ? (
        <ResourceSection
          description="Cada salvamento gera uma nova versão. Aqui já fica visível a trilha editorial do item selecionado."
          eyebrow="Historico"
          title="Versoes do conteudo"
        >
          {loadingSelection ? (
            <div className="rounded-2xl border border-[#d9cbb6] bg-[#faf6f0] px-4 py-3 text-sm text-slate-600">
              Carregando versoes...
            </div>
          ) : (
            <ResourceTable
              columns={[
                {
                  key: 'version',
                  header: 'Versao',
                  render: (item: ContentVersionSummary) => `v${item.versionNumber}`,
                },
                {
                  key: 'author',
                  header: 'Criada por',
                  render: (item: ContentVersionSummary) =>
                    item.createdByUser?.name ?? item.createdByUser?.email ?? 'Sistema',
                },
                {
                  key: 'date',
                  header: 'Data',
                  render: (item: ContentVersionSummary) =>
                    new Date(item.createdAt).toLocaleString('pt-BR'),
                },
                {
                  key: 'snapshot',
                  header: 'Snapshot',
                  render: (item: ContentVersionSummary) =>
                    item.snapshotJson?.capturedAt ?? 'Snapshot registrado',
                },
              ]}
              emptyMessage="Nenhuma versao encontrada."
              items={versions}
            />
          )}
        </ResourceSection>
      ) : null}

      <ResourceSection
        description="Selecione um item para editar, publicar e consultar o histórico editorial."
        eyebrow="Editorial"
        title="Conteudos"
      >
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : (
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
                key: 'published',
                header: 'Publicacao',
                render: (item: ContentSummary) =>
                  item.publishedAt
                    ? new Date(item.publishedAt).toLocaleString('pt-BR')
                    : 'Nao publicado',
              },
              {
                key: 'actions',
                header: 'Acoes',
                render: (item: ContentSummary) => (
                  <button
                    className="rounded-2xl border border-[#d9cbb6] bg-white px-4 py-2 text-xs font-semibold text-brand-ink hover:border-brand-teal"
                    onClick={() => loadContentForEditing(item.id)}
                    type="button"
                  >
                    Editar
                  </button>
                ),
              },
            ]}
            emptyMessage="Nenhum conteudo encontrado."
            items={items}
          />
        )}
      </ResourceSection>
    </div>
  );
}

function toDateTimeLocal(value?: string | null) {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  const timezoneOffset = date.getTimezoneOffset() * 60_000;
  const localDate = new Date(date.getTime() - timezoneOffset);
  return localDate.toISOString().slice(0, 16);
}
