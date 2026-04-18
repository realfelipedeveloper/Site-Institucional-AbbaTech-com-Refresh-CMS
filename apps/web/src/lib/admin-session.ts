'use client';

import { AdminSession } from './admin-types';

const STORAGE_KEY = 'refresh_admin_session';

function isValidAdminSession(value: unknown): value is AdminSession {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const session = value as Partial<AdminSession>;

  return (
    typeof session.accessToken === 'string' &&
    session.accessToken.length > 0 &&
    !!session.user &&
    typeof session.user === 'object' &&
    typeof session.user.email === 'string' &&
    typeof session.user.projectCode === 'string' &&
    Array.isArray(session.user.roles)
  );
}

export function getAdminSession(): AdminSession | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const rawValue = window.localStorage.getItem(STORAGE_KEY);
  if (!rawValue) {
    return null;
  }

  try {
    const parsedValue = JSON.parse(rawValue) as unknown;

    if (!isValidAdminSession(parsedValue)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return parsedValue;
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function setAdminSession(session: AdminSession) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearAdminSession() {
  window.localStorage.removeItem(STORAGE_KEY);
}
