'use client';

import { clearAdminSession, getAdminSession } from './admin-session';
import { AdminSession } from './admin-types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3011/api';

type RequestOptions = RequestInit & {
  auth?: boolean;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { auth = true, headers, body, ...rest } = options;
  const session = auth ? getAdminSession() : null;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    body,
    headers: {
      ...(session?.accessToken
        ? {
            Authorization: `Bearer ${session.accessToken}`,
          }
        : {}),
      ...(!isFormData
        ? {
            'Content-Type': 'application/json',
          }
        : {}),
      ...(headers ?? {}),
    },
    cache: 'no-store',
  });

  if (response.status === 401) {
    clearAdminSession();
  }

  if (!response.ok) {
    const payload = (await safeJson(response)) as { message?: string | string[] } | null;
    const message =
      typeof payload?.message === 'string'
        ? payload.message
        : Array.isArray(payload?.message)
          ? payload.message.join(' ')
          : 'Nao foi possivel concluir a requisicao.';

    throw new Error(message);
  }

  return (await safeJson(response)) as T;
}

export function getPublicApiOrigin() {
  return API_BASE_URL.replace(/\/api$/, '');
}

export function loginRequest(payload: {
  projectCode: string;
  identifier: string;
  password: string;
}) {
  return apiRequest<AdminSession>('/auth/login', {
    auth: false,
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

async function safeJson(response: Response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
