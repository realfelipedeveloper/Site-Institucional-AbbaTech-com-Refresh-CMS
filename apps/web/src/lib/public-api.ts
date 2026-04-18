import 'server-only';

import {
  PublicContentResponse,
  PublicLandingResponse,
  PublicNavigationResponse,
  PublicSectionResponse,
} from './public-types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3011/api';

async function publicRequest<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Public API request failed with status ${response.status}.`);
  }

  return (await response.json()) as T;
}

export function getPublicAssetUrl(storagePath: string) {
  return `${API_BASE_URL.replace(/\/api$/, '')}/uploads/${storagePath}`;
}

export function getPublicNavigation(projectCode: string) {
  return publicRequest<PublicNavigationResponse>(`/public/${projectCode}/navigation`);
}

export function getPublicLanding(projectCode: string) {
  return publicRequest<PublicLandingResponse>(`/public/${projectCode}/landing`);
}

export function getPublicSection(projectCode: string, slug: string) {
  return publicRequest<PublicSectionResponse>(`/public/${projectCode}/sections/${slug}`);
}

export function getPublicContent(projectCode: string, slug: string) {
  return publicRequest<PublicContentResponse>(`/public/${projectCode}/content/${slug}`);
}
