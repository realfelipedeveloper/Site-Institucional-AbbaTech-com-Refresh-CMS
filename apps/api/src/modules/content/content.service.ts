import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ContentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CreateContentDto } from './dto/create-content.dto';
import { UpdateContentDto } from './dto/update-content.dto';
import { UpdateContentStatusDto } from './dto/update-content-status.dto';

const contentInclude = Prisma.validator<Prisma.ContentItemInclude>()({
  project: true,
  contentType: {
    include: {
      fields: {
        orderBy: {
          sortOrder: 'asc',
        },
      },
    },
  },
  author: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  owner: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  featuredMedia: true,
  sections: {
    include: {
      section: true,
    },
  },
  tags: {
    include: {
      tag: true,
    },
  },
});

const publicContentInclude = Prisma.validator<Prisma.ContentItemInclude>()({
  featuredMedia: true,
  contentType: true,
  sections: {
    include: {
      section: {
        include: {
          slugs: {
            orderBy: {
              createdAt: 'asc',
            },
          },
        },
      },
    },
  },
});

type ContentWithRelations = Prisma.ContentItemGetPayload<{
  include: typeof contentInclude;
}>;

type ContentMutationPayload = {
  projectId: string;
  contentTypeId: string;
  authorUserId?: string | null;
  ownerUserId?: string | null;
  status?: ContentStatus;
  title: string;
  slug: string;
  summary?: string | null;
  body?: string | null;
  excerpt?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  featuredMediaId?: string | null;
  customFieldsJson?: Prisma.JsonValue | Record<string, unknown> | null;
  publishedAt?: string | Date | null;
  startsAt?: string | Date | null;
  expiresAt?: string | Date | null;
  isFeatured?: boolean | null;
  sectionIds?: string[];
  primarySectionId?: string;
  tagIds?: string[];
};

@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(projectId?: string, status?: ContentStatus) {
    return this.prisma.contentItem.findMany({
      where: {
        ...(projectId ? { projectId } : {}),
        ...(status ? { status } : {}),
      },
      include: contentInclude,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const content = await this.prisma.contentItem.findUnique({
      where: { id },
      include: {
        ...contentInclude,
        versions: {
          orderBy: {
            versionNumber: 'desc',
          },
        },
      },
    });

    if (!content) {
      throw new NotFoundException('Conteudo nao encontrado.');
    }

    return content;
  }

  async getPublicLanding(projectCode: string) {
    const project = await this.prisma.project.findUnique({
      where: {
        code: projectCode,
      },
      select: {
        id: true,
        code: true,
        name: true,
        publicTitle: true,
        defaultSeoTitle: true,
        defaultSeoDescription: true,
      },
    });

    if (!project) {
      throw new NotFoundException('Projeto publico nao encontrado.');
    }

    const [featuredContent, latestContent] = await Promise.all([
      this.prisma.contentItem.findMany({
        where: {
          projectId: project.id,
          isFeatured: true,
          ...this.getPublishedContentWhere(),
        },
        include: publicContentInclude,
        orderBy: [{ publishedAt: 'desc' }, { updatedAt: 'desc' }],
        take: 3,
      }),
      this.prisma.contentItem.findMany({
        where: {
          projectId: project.id,
          ...this.getPublishedContentWhere(),
        },
        include: publicContentInclude,
        orderBy: [{ publishedAt: 'desc' }, { updatedAt: 'desc' }],
        take: 8,
      }),
    ]);

    return {
      project,
      featuredContent,
      latestContent,
    };
  }

  async getPublicContent(projectCode: string, slug: string) {
    const content = await this.prisma.contentItem.findFirst({
      where: {
        slug,
        project: {
          code: projectCode,
        },
        ...this.getPublishedContentWhere(),
      },
      include: {
        ...publicContentInclude,
        project: {
          select: {
            id: true,
            code: true,
            name: true,
            publicTitle: true,
            defaultSeoTitle: true,
            defaultSeoDescription: true,
          },
        },
      },
    });

    if (!content) {
      throw new NotFoundException('Conteudo publico nao encontrado.');
    }

    return content;
  }

  async create(dto: CreateContentDto) {
    await this.ensureProjectStructure(dto);
    const payload = this.buildCreateContentPayload(dto);

    return this.prisma.$transaction(async (tx) => {
      const created = await tx.contentItem.create({
        data: payload,
        include: contentInclude,
      });

      await tx.contentVersion.create({
        data: {
          contentItemId: created.id,
          versionNumber: 1,
          createdByUserId: dto.ownerUserId ?? dto.authorUserId,
          snapshotJson: this.buildSnapshot(created),
        },
      });

      return tx.contentItem.findUniqueOrThrow({
        where: { id: created.id },
        include: {
          ...contentInclude,
          versions: {
            orderBy: {
              versionNumber: 'desc',
            },
          },
        },
      });
    });
  }

  async update(id: string, dto: UpdateContentDto) {
    const current = await this.findOne(id);
    const merged: ContentMutationPayload = {
      projectId: dto.projectId ?? current.projectId,
      contentTypeId: dto.contentTypeId ?? current.contentTypeId,
      authorUserId: dto.authorUserId ?? current.authorUserId,
      ownerUserId: dto.ownerUserId ?? current.ownerUserId,
      status: dto.status ?? current.status,
      title: dto.title ?? current.title,
      slug: dto.slug ?? current.slug,
      summary: dto.summary ?? current.summary,
      body: dto.body ?? current.body,
      excerpt: dto.excerpt ?? current.excerpt,
      seoTitle: dto.seoTitle ?? current.seoTitle,
      seoDescription: dto.seoDescription ?? current.seoDescription,
      featuredMediaId: dto.featuredMediaId ?? current.featuredMediaId,
      customFieldsJson: dto.customFieldsJson ?? current.customFieldsJson,
      publishedAt: dto.publishedAt ?? current.publishedAt,
      startsAt: dto.startsAt ?? current.startsAt,
      expiresAt: dto.expiresAt ?? current.expiresAt,
      isFeatured: dto.isFeatured ?? current.isFeatured,
      sectionIds: dto.sectionIds ?? current.sections.map((item) => item.sectionId),
      primarySectionId:
        dto.primarySectionId ??
        current.sections.find((item) => item.isPrimary)?.sectionId ??
        undefined,
      tagIds: dto.tagIds ?? current.tags.map((item) => item.tagId),
    };

    await this.ensureProjectStructure(merged);
    const payload = this.buildUpdateContentPayload(merged);

    return this.prisma.$transaction(async (tx) => {
      await tx.contentItem.update({
        where: { id },
        data: payload,
      });

      const nextVersionNumber =
        (await tx.contentVersion.aggregate({
          where: {
            contentItemId: id,
          },
          _max: {
            versionNumber: true,
          },
        }))._max.versionNumber ?? 0;

      await tx.contentVersion.create({
        data: {
          contentItemId: id,
          versionNumber: nextVersionNumber + 1,
          createdByUserId: merged.ownerUserId ?? merged.authorUserId,
          snapshotJson: this.buildSnapshot(merged),
        },
      });

      return tx.contentItem.findUniqueOrThrow({
        where: { id },
        include: {
          ...contentInclude,
          versions: {
            orderBy: {
              versionNumber: 'desc',
            },
          },
        },
      });
    });
  }

  async updateStatus(id: string, dto: UpdateContentStatusDto) {
    await this.findOne(id);

    return this.prisma.contentItem.update({
      where: { id },
      data: {
        status: dto.status,
        publishedAt:
          dto.status === ContentStatus.published
            ? dto.publishedAt
              ? this.toDate(dto.publishedAt)
              : new Date()
            : dto.publishedAt
              ? this.toDate(dto.publishedAt)
              : undefined,
        startsAt: dto.startsAt ? this.toDate(dto.startsAt) : undefined,
        expiresAt: dto.expiresAt ? this.toDate(dto.expiresAt) : undefined,
      },
    });
  }

  async listVersions(id: string) {
    await this.findOne(id);

    return this.prisma.contentVersion.findMany({
      where: {
        contentItemId: id,
      },
      include: {
        createdByUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        versionNumber: 'desc',
      },
    });
  }

  private async ensureProjectStructure(dto: {
    projectId: string;
    contentTypeId: string;
    authorUserId?: string | null;
    ownerUserId?: string | null;
    sectionIds?: string[];
    primarySectionId?: string;
    tagIds?: string[];
  }) {
    const project = await this.prisma.project.findUnique({
      where: { id: dto.projectId },
      select: { id: true },
    });

    if (!project) {
      throw new BadRequestException('Projeto informado nao existe.');
    }

    const contentType = await this.prisma.contentType.findFirst({
      where: {
        id: dto.contentTypeId,
        projectId: dto.projectId,
      },
      select: { id: true },
    });

    if (!contentType) {
      throw new BadRequestException('Tipo de conteudo invalido para o projeto.');
    }

    const userIds = [dto.authorUserId, dto.ownerUserId].filter(Boolean) as string[];
    if (userIds.length) {
      const usersCount = await this.prisma.user.count({
        where: {
          id: {
            in: userIds,
          },
          projectId: dto.projectId,
        },
      });

      if (usersCount !== userIds.length) {
        throw new BadRequestException('Autor ou responsavel invalido para o projeto.');
      }
    }

    const sectionIds = dto.sectionIds ?? [];
    if (sectionIds.length) {
      const sectionsCount = await this.prisma.section.count({
        where: {
          id: {
            in: sectionIds,
          },
          projectId: dto.projectId,
        },
      });

      if (sectionsCount !== sectionIds.length) {
        throw new BadRequestException('Uma ou mais secoes nao pertencem ao projeto.');
      }
    }

    if (dto.primarySectionId && !sectionIds.includes(dto.primarySectionId)) {
      throw new BadRequestException('A secao primaria precisa estar na lista de secoes vinculadas.');
    }

    const tagIds = dto.tagIds ?? [];
    if (tagIds.length) {
      const tagsCount = await this.prisma.tag.count({
        where: {
          id: {
            in: tagIds,
          },
          projectId: dto.projectId,
        },
      });

      if (tagsCount !== tagIds.length) {
        throw new BadRequestException('Uma ou mais tags nao pertencem ao projeto.');
      }
    }
  }

  private buildBaseContentPayload(dto: ContentMutationPayload) {
    const sectionIds = dto.sectionIds ?? [];
    const tagIds = dto.tagIds ?? [];

    return {
      projectId: dto.projectId,
      contentTypeId: dto.contentTypeId,
      authorUserId: dto.authorUserId,
      ownerUserId: dto.ownerUserId,
      status: dto.status ?? ContentStatus.draft,
      title: dto.title,
      slug: dto.slug,
      summary: dto.summary,
      body: dto.body,
      excerpt: dto.excerpt,
      seoTitle: dto.seoTitle,
      seoDescription: dto.seoDescription,
      featuredMediaId: dto.featuredMediaId,
      customFieldsJson: (dto.customFieldsJson ?? {}) as Prisma.InputJsonValue,
      publishedAt: dto.publishedAt ? this.toDate(dto.publishedAt) : undefined,
      startsAt: dto.startsAt ? this.toDate(dto.startsAt) : undefined,
      expiresAt: dto.expiresAt ? this.toDate(dto.expiresAt) : undefined,
      isFeatured: dto.isFeatured ?? false,
      sectionIds,
      tagIds,
    };
  }

  private buildCreateContentPayload(dto: ContentMutationPayload) {
    const { sectionIds, tagIds, ...basePayload } = this.buildBaseContentPayload(dto);

    return {
      ...basePayload,
      sections: {
        create: sectionIds.map((sectionId) => ({
          sectionId,
          isPrimary: sectionId === dto.primarySectionId,
        })),
      },
      tags: {
        create: tagIds.map((tagId) => ({
          tagId,
        })),
      },
    };
  }

  private buildUpdateContentPayload(dto: ContentMutationPayload) {
    const { sectionIds, tagIds, ...basePayload } = this.buildBaseContentPayload(dto);

    return {
      ...basePayload,
      sections: {
        deleteMany: {},
        create: sectionIds.map((sectionId) => ({
          sectionId,
          isPrimary: sectionId === dto.primarySectionId,
        })),
      },
      tags: {
        deleteMany: {},
        create: tagIds.map((tagId) => ({
          tagId,
        })),
      },
    };
  }

  private buildSnapshot(content: ContentWithRelations | ContentMutationPayload) {
    return {
      payload: content,
      capturedAt: new Date().toISOString(),
    } as Prisma.InputJsonValue;
  }

  private toDate(value: string | Date) {
    return value instanceof Date ? value : new Date(value);
  }

  private getPublishedContentWhere() {
    const now = new Date();

    return {
      status: ContentStatus.published,
      AND: [
        {
          OR: [{ startsAt: null }, { startsAt: { lte: now } }],
        },
        {
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
      ],
    };
  }

}
