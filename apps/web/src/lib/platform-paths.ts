const FALLBACK_API_BASE_URL = 'http://localhost:3011/api';
const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';

export const PORTAL_BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH ?? (IS_DEVELOPMENT ? '' : '/portal');
export const PUBLIC_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? FALLBACK_API_BASE_URL;
export const DEFAULT_PROJECT_CODE = process.env.NEXT_PUBLIC_DEFAULT_PROJECT_CODE ?? 'demo';

export function portalPath(path = '') {
  return `${PORTAL_BASE_PATH}${path}`;
}

export function getPublicApiOrigin() {
  return PUBLIC_API_BASE_URL.replace(/\/api$/, '');
}
