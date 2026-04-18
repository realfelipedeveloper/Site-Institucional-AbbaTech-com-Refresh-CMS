export type PublicProject = {
  id: string;
  code: string;
  name: string;
  publicTitle: string | null;
  defaultSeoTitle: string | null;
  defaultSeoDescription: string | null;
};

export type PublicSectionNavItem = {
  id: string;
  name: string;
  menuLabel: string | null;
  slugs: Array<{ slug: string; isPrimary: boolean }>;
  children?: PublicSectionNavItem[];
};

export type PublicMedia = {
  id: string;
  originalName: string;
  altText: string | null;
  caption: string | null;
  storagePath: string;
  mimeType: string;
};

export type PublicContentCard = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  excerpt: string | null;
  body?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  publishedAt: string | null;
  updatedAt?: string;
  featuredMedia: PublicMedia | null;
  contentType: {
    id: string;
    name: string;
    slug: string;
  };
  sections: Array<{
    isPrimary: boolean;
    section: {
      id: string;
      name: string;
      slugs: Array<{ slug: string; isPrimary: boolean }>;
    };
  }>;
};

export type PublicLandingResponse = {
  project: PublicProject;
  featuredContent: PublicContentCard[];
  latestContent: PublicContentCard[];
};

export type PublicNavigationResponse = {
  project: PublicProject;
  sections: PublicSectionNavItem[];
};

export type PublicSectionResponse = {
  project: PublicProject;
  section: {
    id: string;
    name: string;
    title: string | null;
    description: string | null;
    menuLabel: string | null;
    slugs: Array<{ slug: string; isPrimary: boolean }>;
    children: PublicSectionNavItem[];
    contentLinks: Array<{
      isPrimary: boolean;
      contentItem: PublicContentCard;
    }>;
  };
};

export type PublicContentResponse = PublicContentCard & {
  project: PublicProject;
};
