'use client';

import { FormEvent, useEffect, useState } from 'react';
import { apiRequest } from '@/lib/admin-api';
import { ContentTypeSummary, ProjectSummary } from '@/lib/admin-types';
import { ResourceSection } from './resource-section';
import { ResourceTable } from './resource-table';

type ContentTypeFieldForm = {
  fieldKey: string;
  label: string;
  fieldType: string;
  required: boolean;
};

type ContentTypeFormState = {
  projectId: string;
  name: string;
  slug: string;
  description: string;
  status: string;
  supportsListing: boolean;
  supportsDetail: boolean;
  supportsExpiration: boolean;
  supportsTags: boolean;
  supportsFeaturedImage: boolean;
  supportsGallery: boolean;
  fields: ContentTypeFieldForm[];
};

const fieldTypeOptions = [
  'text',
  'textarea',
  'richtext',
  'date',
  'datetime',
  'boolean',
  'select',
  'multiselect',
  'media',
  'file',
  'url',
  'number',
] as const;

const capabilityOptions: Array<{
  key:
    | 'supportsListing'
    | 'supportsDetail'
    | 'supportsExpiration'
    | 'supportsTags'
    | 'supportsFeaturedImage'
    | 'supportsGallery';
  label: string;
}> = [
  { key: 'supportsListing', label: 'Permitir listagem' },
  { key: 'supportsDetail', label: 'Permitir detalhe' },
  { key: 'supportsExpiration', label: 'Permitir expiracao' },
  { key: 'supportsTags', label: 'Permitir tags' },
  { key: 'supportsFeaturedImage', label: 'Permitir destaque' },
  { key: 'supportsGallery', label: 'Permitir galeria' },
];

const initialContentTypeFormState: ContentTypeFormState = {
  projectId: '',
  name: '',
  slug: '',
  description: '',
  status: 'active',
  supportsListing: true,
  supportsDetail: true,
  supportsExpiration: true,
  supportsTags: true,
  supportsFeaturedImage: true,
  supportsGallery: false,
  fields: [
    {
      fieldKey: 'body',
      label: 'Corpo',
      fieldType: 'richtext',
      required: true,
    },
  ],
};

export function ContentTypesClient() {
  const [items, setItems] = useState<ContentTypeSummary[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [form, setForm] = useState<ContentTypeFormState>(initialContentTypeFormState);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [contentTypesResponse, projectsResponse] = await Promise.all([
          apiRequest<ContentTypeSummary[]>('/content-types'),
          apiRequest<ProjectSummary[]>('/projects'),
        ]);

        setItems(contentTypesResponse);
        setProjects(projectsResponse);
        setForm((current) => ({
          ...current,
          projectId: current.projectId || projectsResponse[0]?.id || '',
        }));
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Nao foi possivel carregar os tipos de conteudo.',
        );
      }
    }

    void load();
  }, []);

  async function reloadContentTypes() {
    const response = await apiRequest<ContentTypeSummary[]>('/content-types');
    setItems(response);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      await apiRequest('/content-types', {
        method: 'POST',
        body: JSON.stringify({
          projectId: form.projectId,
          name: form.name,
          slug: form.slug,
          description: form.description || undefined,
          status: form.status,
          supportsListing: form.supportsListing,
          supportsDetail: form.supportsDetail,
          supportsExpiration: form.supportsExpiration,
          supportsTags: form.supportsTags,
          supportsFeaturedImage: form.supportsFeaturedImage,
          supportsGallery: form.supportsGallery,
          fields: form.fields
            .filter((field) => field.fieldKey && field.label)
            .map((field, index) => ({
              fieldKey: field.fieldKey,
              label: field.label,
              fieldType: field.fieldType,
              required: field.required,
              sortOrder: index,
            })),
        }),
      });

      await reloadContentTypes();
      setForm({
        ...initialContentTypeFormState,
        projectId: form.projectId,
      });
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : 'Nao foi possivel cadastrar o tipo de conteudo.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <ResourceSection
        description="Tipos de conteudo substituem o conceito legado de mascara por um modelo explícito de campos e capacidades."
        eyebrow="Modelagem"
        title="Novo tipo de conteudo"
      >
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Projeto</span>
              <select
                className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                onChange={(event) =>
                  setForm((current) => ({ ...current, projectId: event.target.value }))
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
              <span className="mb-2 block text-sm font-medium text-slate-700">Status</span>
              <select
                className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                onChange={(event) =>
                  setForm((current) => ({ ...current, status: event.target.value }))
                }
                value={form.status}
              >
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Nome</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Ex: Noticia"
                value={form.name}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Slug</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
                placeholder="noticia"
                value={form.slug}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Descricao</span>
            <textarea
              className="min-h-24 w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              placeholder="Explica o papel editorial deste tipo"
              value={form.description}
            />
          </label>

          <div className="grid gap-3 rounded-3xl border border-[#ece2d4] bg-[#faf6f0] p-4 md:grid-cols-3">
            {capabilityOptions.map((option) => (
              <label key={option.key} className="flex items-center gap-3 text-sm text-slate-700">
                <input
                  checked={form[option.key]}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      [option.key]: event.target.checked,
                    }))
                  }
                  type="checkbox"
                />
                {option.label}
              </label>
            ))}
          </div>

          <div className="rounded-3xl border border-[#ece2d4] bg-[#faf6f0] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-brand-ink">Campos do tipo</p>
                <p className="mt-1 text-sm text-slate-600">
                  Defina a estrutura editorial mínima do conteúdo.
                </p>
              </div>
              <button
                className="rounded-2xl border border-[#d9cbb6] bg-white px-4 py-2 text-sm font-semibold text-brand-ink hover:border-brand-teal"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    fields: [
                      ...current.fields,
                      {
                        fieldKey: '',
                        label: '',
                        fieldType: 'text',
                        required: false,
                      },
                    ],
                  }))
                }
                type="button"
              >
                Adicionar campo
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {form.fields.map((field, index) => (
                <div
                  key={`${field.fieldKey}-${index}`}
                  className="grid gap-3 rounded-2xl border border-[#e7dccd] bg-white p-4 md:grid-cols-[1fr_1fr_180px_auto]"
                >
                  <input
                    className="rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        fields: current.fields.map((currentField, currentIndex) =>
                          currentIndex === index
                            ? { ...currentField, fieldKey: event.target.value }
                            : currentField,
                        ),
                      }))
                    }
                    placeholder="field_key"
                    value={field.fieldKey}
                  />
                  <input
                    className="rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        fields: current.fields.map((currentField, currentIndex) =>
                          currentIndex === index
                            ? { ...currentField, label: event.target.value }
                            : currentField,
                        ),
                      }))
                    }
                    placeholder="Label"
                    value={field.label}
                  />
                  <select
                    className="rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        fields: current.fields.map((currentField, currentIndex) =>
                          currentIndex === index
                            ? { ...currentField, fieldType: event.target.value }
                            : currentField,
                        ),
                      }))
                    }
                    value={field.fieldType}
                  >
                    {fieldTypeOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <input
                        checked={field.required}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            fields: current.fields.map((currentField, currentIndex) =>
                              currentIndex === index
                                ? { ...currentField, required: event.target.checked }
                                : currentField,
                            ),
                          }))
                        }
                        type="checkbox"
                      />
                      Obrigatorio
                    </label>
                    <button
                      className="rounded-2xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          fields:
                            current.fields.length === 1
                              ? current.fields
                              : current.fields.filter((_, currentIndex) => currentIndex !== index),
                        }))
                      }
                      type="button"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {formError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {formError}
            </div>
          ) : null}

          <button
            className="rounded-2xl bg-brand-teal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-ink disabled:opacity-70"
            disabled={submitting || !form.projectId}
            type="submit"
          >
            {submitting ? 'Salvando tipo...' : 'Cadastrar tipo de conteudo'}
          </button>
        </form>
      </ResourceSection>

      <ResourceSection
        description="Tipos de conteudo já cadastrados e a composição básica de campos de cada um."
        eyebrow="Modelagem"
        title="Tipos de conteudo"
      >
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          <ResourceTable
            columns={[
              {
                key: 'name',
                header: 'Tipo',
                render: (item: ContentTypeSummary) => (
                  <div>
                    <p className="font-semibold text-brand-ink">{item.name}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">
                      {item.slug}
                    </p>
                  </div>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (item: ContentTypeSummary) => item.status,
              },
              {
                key: 'fields',
                header: 'Campos',
                render: (item: ContentTypeSummary) =>
                  item.fields
                    .map(
                      (field: ContentTypeSummary['fields'][number]) =>
                        `${field.label} (${field.fieldType})`,
                    )
                    .join(', ') || 'Sem campos',
              },
            ]}
            emptyMessage="Nenhum tipo de conteudo encontrado."
            items={items}
          />
        )}
      </ResourceSection>
    </div>
  );
}
