import 'server-only';

import {
  PublicContentResponse,
  PublicLandingResponse,
  PublicNavigationResponse,
  PublicSectionResponse,
} from './public-types';
import { getPublicApiOrigin, PUBLIC_API_BASE_URL } from './platform-paths';

async function publicRequest<T>(path: string): Promise<T> {
  const response = await fetch(`${PUBLIC_API_BASE_URL}${path}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Public API request failed with status ${response.status}.`);
  }

  return (await response.json()) as T;
}

export function getPublicAssetUrl(storagePath: string) {
  return `${getPublicApiOrigin()}/uploads/${storagePath}`;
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
