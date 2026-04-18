'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '@/lib/admin-api';
import { ProjectSummary, RoleSummary, UserSummary } from '@/lib/admin-types';
import { ResourceSection } from './resource-section';
import { ResourceTable } from './resource-table';

type UserFormState = {
  id: string | null;
  projectId: string;
  name: string;
  email: string;
  username: string;
  password: string;
  status: string;
  roleIds: string[];
};

const initialFormState: UserFormState = {
  id: null,
  projectId: '',
  name: '',
  email: '',
  username: '',
  password: '',
  status: 'pending',
  roleIds: [],
};

const statusOptions = ['active', 'inactive', 'pending', 'blocked'] as const;

export function UsersClient() {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [form, setForm] = useState<UserFormState>(initialFormState);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  const availableRoles = useMemo(
    () => roles.filter((role) => role.projectId === form.projectId),
    [form.projectId, roles],
  );

  useEffect(() => {
    async function load() {
      try {
        const [usersResponse, projectsResponse, rolesResponse] = await Promise.all([
          apiRequest<UserSummary[]>('/users'),
          apiRequest<ProjectSummary[]>('/projects'),
          apiRequest<RoleSummary[]>('/roles'),
        ]);

        setUsers(usersResponse);
        setProjects(projectsResponse);
        setRoles(rolesResponse);
        setForm((current) => ({
          ...current,
          projectId: current.projectId || projectsResponse[0]?.id || '',
        }));
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Nao foi possivel carregar os usuarios.',
        );
      }
    }

    void load();
  }, []);

  async function reloadUsers() {
    const response = await apiRequest<UserSummary[]>('/users');
    setUsers(response);
  }

  function resetForm(projectId = form.projectId) {
    setForm({
      ...initialFormState,
      projectId,
    });
    setFormError(null);
  }

  function startEdit(user: UserSummary) {
    setFeedback(null);
    setFormError(null);
    setForm({
      id: user.id,
      projectId: user.projectId,
      name: user.name,
      email: user.email,
      username: user.username ?? '',
      password: '',
      status: user.status,
      roleIds: user.roles.map((entry) => entry.role.id),
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFeedback(null);

    try {
      if (form.id) {
        await apiRequest(`/users/${form.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            username: form.username || undefined,
          }),
        });

        await apiRequest(`/users/${form.id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({
            status: form.status,
          }),
        });

        await apiRequest(`/users/${form.id}/roles`, {
          method: 'POST',
          body: JSON.stringify({
            roleIds: form.roleIds,
          }),
        });

        setFeedback('Usuario atualizado com sucesso.');
      } else {
        const createdUser = await apiRequest<UserSummary>('/users', {
          method: 'POST',
          body: JSON.stringify({
            projectId: form.projectId,
            name: form.name,
            email: form.email,
            username: form.username || undefined,
            password: form.password,
          }),
        });

        if (form.status !== 'pending') {
          await apiRequest(`/users/${createdUser.id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({
              status: form.status,
            }),
          });
        }

        await apiRequest(`/users/${createdUser.id}/roles`, {
          method: 'POST',
          body: JSON.stringify({
            roleIds: form.roleIds,
          }),
        });

        setFeedback('Usuario cadastrado com sucesso.');
      }

      await reloadUsers();
      resetForm(form.projectId);
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : 'Nao foi possivel salvar o usuario.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(user: UserSummary) {
    const confirmed = window.confirm(`Excluir o usuario ${user.email}?`);
    if (!confirmed) {
      return;
    }

    setDeletingUserId(user.id);
    setFeedback(null);
    setFormError(null);

    try {
      await apiRequest(`/users/${user.id}`, {
        method: 'DELETE',
      });

      await reloadUsers();

      if (form.id === user.id) {
        resetForm(form.projectId);
      }

      setFeedback('Usuario removido com sucesso.');
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : 'Nao foi possivel excluir o usuario.',
      );
    } finally {
      setDeletingUserId(null);
    }
  }

  function renderPermissionCodes(user: UserSummary) {
    const codes = Array.from(
      new Set(
        (user.roles ?? []).flatMap((entry) =>
          (entry.role.permissions ?? []).map((permissionEntry) => permissionEntry.permission.code),
        ),
      ),
    );

    return codes.join(', ') || 'Sem permissao herdada';
  }

  return (
    <div className="space-y-8">
      <ResourceSection
        description="Cadastre operadores, ajuste status e vincule perfis para liberar acessos administrativos."
        eyebrow="Governanca"
        title={form.id ? 'Editar usuario' : 'Novo usuario'}
      >
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Projeto</span>
              <select
                className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    projectId: event.target.value,
                    roleIds: [],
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
              <span className="mb-2 block text-sm font-medium text-slate-700">Status</span>
              <select
                className="w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm"
                onChange={(event) =>
                  setForm((current) => ({ ...current, status: event.target.value }))
                }
                value={form.status}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Nome</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Nome do operador"
                value={form.name}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">E-mail</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) =>
                  setForm((current) => ({ ...current, email: event.target.value }))
                }
                placeholder="usuario@empresa.com"
                type="email"
                value={form.email}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Username</span>
              <input
                className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                onChange={(event) =>
                  setForm((current) => ({ ...current, username: event.target.value }))
                }
                placeholder="Opcional"
                value={form.username}
              />
            </label>

            {!form.id ? (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Senha inicial</span>
                <input
                  className="w-full rounded-2xl border border-[#d9cbb6] px-4 py-3 text-sm"
                  onChange={(event) =>
                    setForm((current) => ({ ...current, password: event.target.value }))
                  }
                  placeholder="Minimo de 8 caracteres"
                  type="password"
                  value={form.password}
                />
              </label>
            ) : (
              <div className="rounded-2xl border border-[#ece2d4] bg-[#faf6f0] px-4 py-3 text-sm text-slate-600">
                A senha nao e alterada por esta tela. Edite nome, email, status e perfis.
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#ece2d4] bg-[#faf6f0] p-4">
            <p className="text-sm font-semibold text-brand-ink">Perfis vinculados</p>
            <p className="mt-1 text-sm text-slate-600">
              As permissoes do usuario sao herdadas pelos perfis selecionados.
            </p>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {availableRoles.length ? (
                availableRoles.map((role) => (
                  <label
                    key={role.id}
                    className="flex items-start gap-3 rounded-2xl border border-[#e7dccd] bg-white px-4 py-3 text-sm text-slate-700"
                  >
                    <input
                      checked={form.roleIds.includes(role.id)}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          roleIds: event.target.checked
                            ? [...current.roleIds, role.id]
                            : current.roleIds.filter((roleId) => roleId !== role.id),
                        }))
                      }
                      type="checkbox"
                    />
                    <span>
                      <strong className="block text-brand-ink">{role.name}</strong>
                      <span className="mt-1 block text-xs uppercase tracking-[0.2em] text-slate-500">
                        {role.code}
                      </span>
                    </span>
                  </label>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[#d9cbb6] bg-white px-4 py-6 text-sm text-slate-600 md:col-span-2">
                  Nenhum perfil encontrado para o projeto selecionado.
                </div>
              )}
            </div>
          </div>

          {formError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {formError}
            </div>
          ) : null}

          {feedback ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {feedback}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <button
              className="rounded-2xl bg-brand-teal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-ink disabled:opacity-70"
              disabled={
                submitting ||
                !form.projectId ||
                !form.name ||
                !form.email ||
                (!form.id && form.password.length < 8)
              }
              type="submit"
            >
              {submitting
                ? 'Salvando usuario...'
                : form.id
                  ? 'Salvar alteracoes'
                  : 'Cadastrar usuario'}
            </button>

            {form.id ? (
              <button
                className="rounded-2xl border border-[#d9cbb6] bg-white px-5 py-3 text-sm font-semibold text-brand-ink hover:border-brand-teal"
                onClick={() => resetForm(form.projectId)}
                type="button"
              >
                Cancelar edicao
              </button>
            ) : null}
          </div>
        </form>
      </ResourceSection>

      <ResourceSection
        description="Base atual de operadores com status, perfis ativos e permissoes herdadas."
        eyebrow="Governanca"
        title="Usuarios cadastrados"
      >
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          <ResourceTable
            columns={[
              {
                key: 'user',
                header: 'Usuario',
                render: (item: UserSummary) => (
                  <div>
                    <p className="font-semibold text-brand-ink">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.email}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">
                      {item.project.code}
                    </p>
                  </div>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (item: UserSummary) => item.status,
              },
              {
                key: 'roles',
                header: 'Perfis',
                render: (item: UserSummary) =>
                  (item.roles ?? []).map((entry) => entry.role.name).join(', ') || 'Sem perfil',
              },
              {
                key: 'permissions',
                header: 'Permissoes',
                render: (item: UserSummary) => renderPermissionCodes(item),
              },
              {
                key: 'actions',
                header: 'Acoes',
                render: (item: UserSummary) => (
                  <div className="flex flex-wrap gap-2">
                    <button
                      className="rounded-2xl border border-[#d9cbb6] bg-white px-3 py-2 text-xs font-semibold text-brand-ink hover:border-brand-teal"
                      onClick={() => startEdit(item)}
                      type="button"
                    >
                      Editar
                    </button>
                    <button
                      className="rounded-2xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-70"
                      disabled={deletingUserId === item.id}
                      onClick={() => void handleDelete(item)}
                      type="button"
                    >
                      {deletingUserId === item.id ? 'Excluindo...' : 'Excluir'}
                    </button>
                  </div>
                ),
              },
            ]}
            emptyMessage="Nenhum usuario encontrado."
            items={users}
          />
        )}
      </ResourceSection>
    </div>
  );
}
