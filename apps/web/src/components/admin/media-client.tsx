'use client';

import { FormEvent, useEffect, useState } from 'react';
import { apiRequest } from '@/lib/admin-api';
import { MediaSummary, ProjectSummary } from '@/lib/admin-types';
import { getPublicApiOrigin } from '@/lib/platform-paths';
import { ResourceSection } from './resource-section';
import { ResourceTable } from './resource-table';

type MediaFormState = {
  projectId: string;
  altText: string;
  caption: string;
  kind: string;
  file: File | null;
};

const initialMediaFormState: MediaFormState = {
  projectId: '',
  altText: '',
  caption: '',
  kind: 'image',
  file: null,
};

export function MediaClient() {
  const [items, setItems] = useState<MediaSummary[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [form, setForm] = useState<MediaFormState>(initialMediaFormState);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [mediaResponse, projectsResponse] = await Promise.all([
          apiRequest<MediaSummary[]>('/media'),
          apiRequest<ProjectSummary[]>('/projects'),
        ]);

        setItems(mediaResponse);
        setProjects(projectsResponse);
        setForm((current) => ({
          ...current,
          projectId: current.projectId || projectsResponse[0]?.id || '',
        }));
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Nao foi possivel carregar a midia.',
        );
      }
    }

    void load();
  }, []);

  async function reloadMedia() {
    const response = await apiRequest<MediaSummary[]>('/media');
    setItems(response);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      if (!form.file) {
        throw new Error('Selecione um arquivo para upload.');
      }

      const payload = new FormData();
      payload.append('projectId', form.projectId);
      payload.append('kind', form.kind);
      payload.append('altText', form.altText);
      payload.append('caption', form.caption);
      payload.append('file', form.file);

      await apiRequest('/media/upload', {
        method: 'POST',
        body: payload,
      });

      await reloadMedia();
      setForm({
        ...initialMediaFormState,
        projectId: form.projectId,
      });
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : 'Nao foi possivel enviar a midia.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <ResourceSection
        description="Upload local inicial com metadados básicos, já persistindo o asset na API para uso editorial."
        eyebrow="Midia"
        title="Nova midia"
      >
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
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
            <span className="mb-2 block text-sm font-medium text-slate-700">Tipo de midia</span>
            <select
              className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
              onChange={(event) =>
                setForm((current) => ({ ...current, kind: event.target.value }))
              }
              value={form.kind}
            >
              <option value="image">image</option>
              <option value="document">document</option>
              <option value="video">video</option>
              <option value="audio">audio</option>
              <option value="other">other</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Alt text</span>
            <input
              className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
              onChange={(event) =>
                setForm((current) => ({ ...current, altText: event.target.value }))
              }
              placeholder="Descricao acessivel"
              value={form.altText}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Legenda</span>
            <input
              className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
              onChange={(event) =>
                setForm((current) => ({ ...current, caption: event.target.value }))
              }
              placeholder="Legenda editorial"
              value={form.caption}
            />
          </label>

          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-medium text-slate-700">Arquivo</span>
            <input
              className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  file: event.target.files?.[0] ?? null,
                }))
              }
              type="file"
            />
          </label>

          {formError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 md:col-span-2">
              {formError}
            </div>
          ) : null}

          <div className="md:col-span-2">
            <button
              className="rounded-2xl bg-brand-teal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-ink disabled:opacity-70"
              disabled={submitting || !form.projectId || !form.file}
              type="submit"
            >
              {submitting ? 'Enviando midia...' : 'Enviar midia'}
            </button>
          </div>
        </form>
      </ResourceSection>

      <ResourceSection
        description="Biblioteca inicial de assets já disponíveis para vínculo com conteúdo, seções e identidade visual."
        eyebrow="Midia"
        title="Biblioteca"
      >
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          <ResourceTable
            columns={[
              {
                key: 'preview',
                header: 'Preview',
                render: (item: MediaSummary) =>
                  item.kind === 'image' ? (
                    <img
                      alt={item.altText ?? item.originalName}
                      className="h-16 w-24 rounded-2xl object-cover"
                      src={`${getPublicApiOrigin()}${item.publicUrl}`}
                    />
                  ) : (
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                      {item.kind}
                    </span>
                  ),
              },
              {
                key: 'name',
                header: 'Arquivo',
                render: (item: MediaSummary) => (
                  <div>
                    <p className="font-semibold text-brand-ink">{item.originalName}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.mimeType}</p>
                  </div>
                ),
              },
              {
                key: 'meta',
                header: 'Meta',
                render: (item: MediaSummary) =>
                  `${(Number(item.sizeBytes) / 1024).toFixed(1)} KB`,
              },
              {
                key: 'caption',
                header: 'Legenda',
                render: (item: MediaSummary) => item.caption ?? 'Sem legenda',
              },
            ]}
            emptyMessage="Nenhuma midia encontrada."
            items={items}
          />
        )}
      </ResourceSection>
    </div>
  );
}
