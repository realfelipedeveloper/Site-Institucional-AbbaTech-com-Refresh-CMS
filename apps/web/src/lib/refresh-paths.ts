export const REFRESH_BASE_PATH = '/refresh';

export const refreshRoutes = {
  dashboard: REFRESH_BASE_PATH,
  login: `${REFRESH_BASE_PATH}/login`,
  roles: `${REFRESH_BASE_PATH}/roles`,
  sections: `${REFRESH_BASE_PATH}/sections`,
  contentTypes: `${REFRESH_BASE_PATH}/content-types`,
  media: `${REFRESH_BASE_PATH}/media`,
  content: `${REFRESH_BASE_PATH}/content`,
  forms: `${REFRESH_BASE_PATH}/forms`,
} as const;

export function refreshPath(path = '') {
  return `${REFRESH_BASE_PATH}${path}`;
}
