import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CreateContentTypeDto } from './dto/create-content-type.dto';
import { UpdateContentTypeDto } from './dto/update-content-type.dto';

@Injectable()
export class ContentTypesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(projectId?: string) {
    return this.prisma.contentType.findMany({
      where: projectId ? { projectId } : undefined,
      include: {
        fields: {
          orderBy: {
            sortOrder: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const contentType = await this.prisma.contentType.findUnique({
      where: { id },
      include: {
        fields: {
          orderBy: {
            sortOrder: 'asc',
          },
        },
      },
    });

    if (!contentType) {
      throw new NotFoundException('Tipo de conteudo nao encontrado.');
    }

    return contentType;
  }

  async create(dto: CreateContentTypeDto) {
    await this.ensureProjectExists(dto.projectId);

    return this.prisma.contentType.create({
      data: {
        projectId: dto.projectId,
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        status: dto.status,
        supportsListing: dto.supportsListing,
        supportsDetail: dto.supportsDetail,
        supportsExpiration: dto.supportsExpiration,
        supportsTags: dto.supportsTags,
        supportsFeaturedImage: dto.supportsFeaturedImage,
        supportsGallery: dto.supportsGallery,
        fields: dto.fields?.length
          ? {
              create: dto.fields.map((field) => ({
                fieldKey: field.fieldKey,
                label: field.label,
                fieldType: field.fieldType,
                required: field.required ?? false,
                sortOrder: field.sortOrder ?? 0,
                settingsJson: (field.settingsJson ?? {}) as Prisma.InputJsonValue,
              })),
            }
          : undefined,
      },
      include: {
        fields: true,
      },
    });
  }

  async update(id: string, dto: UpdateContentTypeDto) {
    const contentType = await this.findOne(id);
    const projectId = dto.projectId ?? contentType.projectId;

    await this.ensureProjectExists(projectId);

    return this.prisma.$transaction(async (tx) => {
      await tx.contentType.update({
        where: { id },
        data: {
          projectId,
          name: dto.name,
          slug: dto.slug,
          description: dto.description,
          status: dto.status,
          supportsListing: dto.supportsListing,
          supportsDetail: dto.supportsDetail,
          supportsExpiration: dto.supportsExpiration,
          supportsTags: dto.supportsTags,
          supportsFeaturedImage: dto.supportsFeaturedImage,
          supportsGallery: dto.supportsGallery,
        },
      });

      if (dto.fields) {
        await tx.contentTypeField.deleteMany({
          where: {
            contentTypeId: id,
          },
        });

        if (dto.fields.length) {
          await tx.contentTypeField.createMany({
            data: dto.fields.map((field) => ({
              contentTypeId: id,
              fieldKey: field.fieldKey,
              label: field.label,
              fieldType: field.fieldType,
              required: field.required ?? false,
              sortOrder: field.sortOrder ?? 0,
              settingsJson: (field.settingsJson ?? {}) as Prisma.InputJsonValue,
            })),
          });
        }
      }

      return tx.contentType.findUniqueOrThrow({
        where: { id },
        include: {
          fields: {
            orderBy: {
              sortOrder: 'asc',
            },
          },
        },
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
}
