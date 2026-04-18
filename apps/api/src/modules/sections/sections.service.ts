import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';

const sectionInclude = Prisma.validator<Prisma.SectionInclude>()({
  parent: true,
  children: {
    orderBy: {
      sortOrder: 'asc',
    },
  },
  slugs: {
    orderBy: {
      createdAt: 'asc',
    },
  },
  roleScopes: true,
  contentLinks: {
    include: {
      contentItem: {
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
        },
      },
    },
  },
});

type SectionWithRelations = Prisma.SectionGetPayload<{
  include: typeof sectionInclude;
}>;

@Injectable()
export class SectionsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(projectId?: string) {
    return this.prisma.section.findMany({
      where: projectId ? { projectId } : undefined,
      include: sectionInclude,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(id: string) {
    const section = await this.prisma.section.findUnique({
      where: { id },
      include: sectionInclude,
    });

    if (!section) {
      throw new NotFoundException('Secao nao encontrada.');
    }

    return section;
  }

  async getPublicNavigation(projectCode: string) {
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

    const sections = await this.prisma.section.findMany({
      where: {
        projectId: project.id,
        isPublic: true,
        showInMenu: true,
        parentId: null,
      },
      include: {
        slugs: {
          orderBy: {
            createdAt: 'asc',
          },
        },
        children: {
          where: {
            isPublic: true,
            showInMenu: true,
          },
          include: {
            slugs: {
              orderBy: {
                createdAt: 'asc',
              },
            },
          },
          orderBy: {
            sortOrder: 'asc',
          },
        },
      },
      orderBy: {
        sortOrder: 'asc',
      },
    });

    return {
      project,
      sections,
    };
  }

  async getPublicSection(projectCode: string, slug: string) {
    const sectionSlug = await this.prisma.sectionSlug.findFirst({
      where: {
        slug,
        project: {
          code: projectCode,
        },
        section: {
          isPublic: true,
        },
      },
      include: {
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
        section: {
          include: {
            slugs: {
              orderBy: {
                createdAt: 'asc',
              },
            },
            children: {
              where: {
                isPublic: true,
              },
              include: {
                slugs: {
                  orderBy: {
                    createdAt: 'asc',
                  },
                },
              },
              orderBy: {
                sortOrder: 'asc',
              },
            },
            contentLinks: {
              where: {
                contentItem: this.getPublishedContentWhere(),
              },
              include: {
                contentItem: {
                  include: {
                    featuredMedia: true,
                    contentType: true,
                    sections: {
                      include: {
                        section: {
                          include: {
                            slugs: true,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!sectionSlug) {
      throw new NotFoundException('Secao publica nao encontrada.');
    }

    return {
      project: sectionSlug.project,
      section: sectionSlug.section,
    };
  }

  async create(dto: CreateSectionDto) {
    await this.ensureProjectExists(dto.projectId);
    await this.ensureParentSection(dto.projectId, dto.parentId);

    return this.prisma.section.create({
      data: {
        projectId: dto.projectId,
        parentId: dto.parentId,
        name: dto.name,
        title: dto.title,
        description: dto.description,
        menuLabel: dto.menuLabel,
        showInMenu: dto.showInMenu,
        isPublic: dto.isPublic,
        sortOrder: dto.sortOrder,
        coverMediaId: dto.coverMediaId,
        slugs: {
          create: this.buildNestedSlugPayload(dto.projectId, dto.primarySlug, dto.slugAliases),
        },
      },
      include: {
        slugs: true,
      },
    });
  }

  async update(id: string, dto: UpdateSectionDto) {
    const section = await this.findOne(id);
    const projectId = dto.projectId ?? section.projectId;

    await this.ensureProjectExists(projectId);
    await this.ensureParentSection(projectId, dto.parentId, id);

    return this.prisma.$transaction(async (tx) => {
      await tx.section.update({
        where: { id },
        data: {
          projectId,
          parentId: dto.parentId,
          name: dto.name,
          title: dto.title,
          description: dto.description,
          menuLabel: dto.menuLabel,
          showInMenu: dto.showInMenu,
          isPublic: dto.isPublic,
          sortOrder: dto.sortOrder,
          coverMediaId: dto.coverMediaId,
        },
      });

      if (dto.primarySlug || dto.slugAliases) {
        const primarySlug =
          dto.primarySlug ??
          section.slugs.find((item) => item.isPrimary)?.slug ??
          section.slugs[0]?.slug;

        await tx.sectionSlug.deleteMany({
          where: {
            sectionId: id,
          },
        });

        await tx.sectionSlug.createMany({
          data: this.buildCreateManySlugPayload(primarySlug, dto.slugAliases, projectId, id),
        });
      }

      return tx.section.findUniqueOrThrow({
        where: { id },
        include: sectionInclude,
      });
    });
  }

  private async ensureProjectExists(projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });

    if (!project) {
      throw new BadRequestException('Projeto informado nao existe.');
    }
  }

  private getPublishedContentWhere() {
    const now = new Date();

    return {
      status: 'published' as const,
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

  private async ensureParentSection(projectId: string, parentId?: string, currentId?: string) {
    if (!parentId) {
      return;
    }

    if (parentId === currentId) {
      throw new BadRequestException('Uma secao nao pode ser pai dela mesma.');
    }

    const parent = await this.prisma.section.findFirst({
      where: {
        id: parentId,
        projectId,
      },
      select: {
        id: true,
      },
    });

    if (!parent) {
      throw new BadRequestException('Secao pai invalida para o projeto informado.');
    }
  }

  private buildNestedSlugPayload(projectId: string, primarySlug: string, slugAliases?: string[]) {
    return this.normalizeSlugs(primarySlug, slugAliases).map((item) => ({
      slug: item.slug,
      isPrimary: item.isPrimary,
      project: {
        connect: {
          id: projectId,
        },
      },
    }));
  }

  private buildCreateManySlugPayload(
    primarySlug: string | undefined,
    slugAliases: string[] | undefined,
    projectId: string,
    sectionId: string,
  ) {
    return this.normalizeSlugs(primarySlug, slugAliases).map((item) => ({
      projectId,
      sectionId,
      slug: item.slug,
      isPrimary: item.isPrimary,
    }));
  }

  private normalizeSlugs(primarySlug: string | undefined, slugAliases?: string[]) {
    if (!primarySlug) {
      throw new BadRequestException('A secao precisa de um slug principal.');
    }

    const aliases = (slugAliases ?? [])
      .filter((item) => item && item !== primarySlug)
      .map((slug) => ({
        slug,
        isPrimary: false,
      }));

    return [
      {
        slug: primarySlug,
        isPrimary: true,
      },
      ...aliases,
    ];
  }
}
