export type AuthenticatedSectionScope = {
  sectionId: string;
  canManage: boolean;
  canPublish: boolean;
};

export type AuthenticatedUser = {
  sub: string;
  projectId: string;
  projectCode: string;
  email: string;
  roles: string[];
  permissions: string[];
  sectionScopes: AuthenticatedSectionScope[];
};
