export type AdminSessionUser = {
  id?: string;
  name?: string;
  email: string;
  projectCode: string;
  roles: string[];
  permissions?: string[];
};

export type AdminSession = {
  accessToken: string;
  user: AdminSessionUser;
};

export type AdminResourceState<T> = {
  items: T[];
  loading: boolean;
  error: string | null;
};

export type ProjectSummary = {
  id: string;
  name: string;
  code: string;
  status: string;
  primaryDomain: string | null;
};

export type SectionSummary = {
  id: string;
  name: string;
  title: string | null;
  projectId: string;
  isPublic: boolean;
  showInMenu: boolean;
  sortOrder: number;
  slugs: Array<{ id: string; slug: string; isPrimary: boolean }>;
};

export type ContentTypeSummary = {
  id: string;
  projectId: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  fields: Array<{ id: string; fieldKey: string; label: string; fieldType: string }>;
};

export type ContentSummary = {
  id: string;
  projectId: string;
  title: string;
  slug: string;
  status: string;
  featuredMediaId?: string | null;
  summary?: string | null;
  body?: string | null;
  excerpt?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  customFieldsJson?: Record<string, unknown> | null;
  startsAt?: string | null;
  expiresAt?: string | null;
  isFeatured?: boolean;
  publishedAt: string | null;
  updatedAt: string;
  contentType: { id: string; name: string; slug: string };
  sections: Array<{
    sectionId: string;
    isPrimary: boolean;
    section: { id: string; name: string };
  }>;
};

export type ContentDetail = ContentSummary & {
  versions?: ContentVersionSummary[];
};

export type ContentVersionSummary = {
  id: string;
  versionNumber: number;
  createdAt: string;
  snapshotJson: {
    capturedAt?: string;
    payload?: unknown;
  };
  createdByUser: {
    id: string;
    name: string;
    email: string;
  } | null;
};

export type MediaSummary = {
  id: string;
  projectId: string;
  uploadedByUserId: string | null;
  storageProvider: string;
  storagePath: string;
  originalName: string;
  mimeType: string;
  sizeBytes: string;
  kind: string;
  altText: string | null;
  caption: string | null;
  createdAt: string;
  publicUrl: string;
};

export type FormFieldSummary = {
  id: string;
  fieldKey: string;
  label: string;
  fieldType: string;
  required: boolean;
  sortOrder: number;
};

export type FormSummary = {
  id: string;
  projectId: string;
  name: string;
  slug: string;
  status: string;
  successMessage: string | null;
  notificationEmail: string | null;
  fields: FormFieldSummary[];
};

export type FormSubmissionSummary = {
  id: string;
  formDefinitionId: string;
  payloadJson: Record<string, unknown>;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  readAt: string | null;
};

export type RoleSummary = {
  id: string;
  projectId: string;
  name: string;
  code: string;
  description: string | null;
  permissions: Array<{
    permission: {
      id: string;
      code: string;
      resource: string;
      action: string;
    };
  }>;
  users: Array<{
    user: {
      id: string;
      name: string;
      email: string;
    };
  }>;
  sectionScopes: Array<{
    sectionId: string;
    canManage: boolean;
    canPublish: boolean;
  }>;
};

export type UserSummary = {
  id: string;
  projectId: string;
  name: string;
  email: string;
  username: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  project: {
    id: string;
    name: string;
    code: string;
  };
  roles: Array<{
    role: {
      id: string;
      name: string;
      code: string;
      permissions?: Array<{
        permission: {
          code: string;
        };
      }>;
    };
  }>;
};
