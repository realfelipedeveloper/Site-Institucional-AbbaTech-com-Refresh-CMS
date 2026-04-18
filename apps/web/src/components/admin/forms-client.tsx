'use client';

import { FormEvent, useEffect, useState } from 'react';
import { apiRequest } from '@/lib/admin-api';
import {
  FormSubmissionSummary,
  FormSummary,
  ProjectSummary,
} from '@/lib/admin-types';
import { ResourceSection } from './resource-section';
import { ResourceTable } from './resource-table';

type FormFieldForm = {
  fieldKey: string;
  label: string;
  fieldType: string;
  required: boolean;
};

type FormFormState = {
  projectId: string;
  name: string;
  slug: string;
  status: string;
  successMessage: string;
  notificationEmail: string;
  fields: FormFieldForm[];
};

const initialFormState: FormFormState = {
  projectId: '',
  name: '',
  slug: '',
  status: 'active',
  successMessage: 'Recebemos sua mensagem com sucesso.',
  notificationEmail: '',
  fields: [
    { fieldKey: 'name', label: 'Nome', fieldType: 'text', required: true },
    { fieldKey: 'email', label: 'E-mail', fieldType: 'text', required: true },
    { fieldKey: 'message', label: 'Mensagem', fieldType: 'textarea', required: true },
  ],
};

const fieldTypeOptions = ['text', 'textarea', 'richtext', 'date', 'datetime', 'boolean', 'select', 'multiselect', 'url', 'number'] as const;

export function FormsClient() {
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [submissions, setSubmissions] = useState<FormSubmissionSummary[]>([]);
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [form, setForm] = useState<FormFormState>(initialFormState);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [formsResponse, projectsResponse] = await Promise.all([
          apiRequest<FormSummary[]>('/forms'),
          apiRequest<ProjectSummary[]>('/projects'),
        ]);

        setForms(formsResponse);
        setProjects(projectsResponse);
        setForm((current) => ({
          ...current,
          projectId: current.projectId || projectsResponse[0]?.id || '',
        }));
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Nao foi possivel carregar os formularios.',
        );
      }
    }

    void load();
  }, []);

  async function reloadForms() {
    const formsResponse = await apiRequest<FormSummary[]>('/forms');
    setForms(formsResponse);
  }

  async function loadSubmissions(formId: string) {
    setSelectedFormId(formId);
    const response = await apiRequest<FormSubmissionSummary[]>(`/forms/${formId}/submissions`);
    setSubmissions(response);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      await apiRequest('/forms', {
        method: 'POST',
        body: JSON.stringify({
          projectId: form.projectId,
          name: form.name,
          slug: form.slug,
          status: form.status,
          successMessage: form.successMessage || undefined,
          notificationEmail: form.notificationEmail || undefined,
          fields: form.fields.map((field, index) => ({
            fieldKey: field.fieldKey,
            label: field.label,
            fieldType: field.fieldType,
            required: field.required,
            sortOrder: index,
          })),
        }),
      });

      await reloadForms();
      setForm({
        ...initialFormState,
        projectId: form.projectId,
      });
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : 'Nao foi possivel cadastrar o formulario.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function markSubmissionAsRead(submissionId: string) {
    await apiRequest(`/forms/submissions/${submissionId}/read`, {
      method: 'PATCH',
      body: JSON.stringify({}),
    });

    if (selectedFormId) {
      await loadSubmissions(selectedFormId);
    }
  }

  return (
    <div className="space-y-8">
      <ResourceSection
        eyebrow="Forms"
        title="Novo formulario"
        description="Modele formulários institucionais e acompanhe as submissões em um fluxo operacional simples."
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
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Slug</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                value={form.slug}
                onChange={(event) =>
                  setForm((current) => ({ ...current, slug: event.target.value }))
                }
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Mensagem de sucesso</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                value={form.successMessage}
                onChange={(event) =>
                  setForm((current) => ({ ...current, successMessage: event.target.value }))
                }
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">E-mail de notificacao</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                value={form.notificationEmail}
                onChange={(event) =>
                  setForm((current) => ({ ...current, notificationEmail: event.target.value }))
                }
              />
            </label>
          </div>

          <div className="rounded-3xl border border-[#ece2d4] bg-[#faf6f0] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-brand-ink">Campos do formulario</p>
                <p className="mt-1 text-sm text-slate-600">
                  Defina a estrutura mínima de entrada.
                </p>
              </div>
              <button
                type="button"
                className="rounded-2xl border border-[#d9cbb6] bg-white px-4 py-2 text-sm font-semibold text-brand-ink hover:border-brand-teal"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    fields: [
                      ...current.fields,
                      { fieldKey: '', label: '', fieldType: 'text', required: false },
                    ],
                  }))
                }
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
                    placeholder="field_key"
                    value={field.fieldKey}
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
                  />
                  <input
                    className="rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                    placeholder="Label"
                    value={field.label}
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
                  />
                  <select
                    className="rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                    value={field.fieldType}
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
                        type="checkbox"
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
                      />
                      Obrigatorio
                    </label>
                    <button
                      type="button"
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
            type="submit"
            disabled={submitting || !form.projectId || !form.name || !form.slug}
            className="rounded-2xl bg-brand-teal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-ink disabled:opacity-70"
          >
            {submitting ? 'Salvando formulario...' : 'Cadastrar formulario'}
          </button>
        </form>
      </ResourceSection>

      <ResourceSection
        eyebrow="Forms"
        title="Formularios"
        description="Lista de formulários configurados e acesso rápido às submissões recebidas."
      >
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          <ResourceTable
            items={forms}
            emptyMessage="Nenhum formulario encontrado."
            columns={[
              {
                key: 'name',
                header: 'Formulario',
                render: (item: FormSummary) => (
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
                render: (item: FormSummary) => item.status,
              },
              {
                key: 'fields',
                header: 'Campos',
                render: (item: FormSummary) =>
                  item.fields.map((field) => field.label).join(', ') || 'Sem campos',
              },
              {
                key: 'actions',
                header: 'Submissoes',
                render: (item: FormSummary) => (
                  <button
                    type="button"
                    className="rounded-2xl border border-[#d9cbb6] bg-white px-4 py-2 text-xs font-semibold text-brand-ink hover:border-brand-teal"
                    onClick={() => loadSubmissions(item.id)}
                  >
                    Ver submissões
                  </button>
                ),
              },
            ]}
          />
        )}
      </ResourceSection>

      {selectedFormId ? (
        <ResourceSection
          eyebrow="Submissoes"
          title="Entradas recebidas"
          description="Registro operacional das mensagens recebidas pelo formulário selecionado."
        >
          <ResourceTable
            items={submissions}
            emptyMessage="Nenhuma submissao encontrada."
            columns={[
              {
                key: 'createdAt',
                header: 'Recebida em',
                render: (item: FormSubmissionSummary) =>
                  new Date(item.createdAt).toLocaleString('pt-BR'),
              },
              {
                key: 'payload',
                header: 'Payload',
                render: (item: FormSubmissionSummary) => (
                  <pre className="max-w-xl overflow-x-auto whitespace-pre-wrap text-xs text-slate-600">
                    {JSON.stringify(item.payloadJson, null, 2)}
                  </pre>
                ),
              },
              {
                key: 'meta',
                header: 'Origem',
                render: (item: FormSubmissionSummary) =>
                  item.ipAddress ?? item.userAgent ?? 'Nao informado',
              },
              {
                key: 'status',
                header: 'Leitura',
                render: (item: FormSubmissionSummary) =>
                  item.readAt ? (
                    new Date(item.readAt).toLocaleString('pt-BR')
                  ) : (
                    <button
                      type="button"
                      className="rounded-2xl border border-[#d9cbb6] bg-white px-4 py-2 text-xs font-semibold text-brand-ink hover:border-brand-teal"
                      onClick={() => markSubmissionAsRead(item.id)}
                    >
                      Marcar como lida
                    </button>
                  ),
              },
            ]}
          />
        </ResourceSection>
      ) : null}
    </div>
  );
}
