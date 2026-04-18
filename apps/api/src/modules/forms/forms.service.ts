import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CreateFormDto } from './dto/create-form.dto';
import { UpdateFormDto } from './dto/update-form.dto';
import { SubmitFormDto } from './dto/submit-form.dto';

const formInclude = Prisma.validator<Prisma.FormDefinitionInclude>()({
  fields: {
    orderBy: {
      sortOrder: 'asc',
    },
  },
});

@Injectable()
export class FormsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(projectId?: string) {
    return this.prisma.formDefinition.findMany({
      where: projectId ? { projectId } : undefined,
      include: formInclude,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const form = await this.prisma.formDefinition.findUnique({
      where: { id },
      include: formInclude,
    });

    if (!form) {
      throw new NotFoundException('Formulario nao encontrado.');
    }

    return form;
  }

  async create(dto: CreateFormDto) {
    await this.ensureProjectExists(dto.projectId);

    return this.prisma.formDefinition.create({
      data: {
        projectId: dto.projectId,
        name: dto.name,
        slug: dto.slug,
        status: dto.status,
        successMessage: dto.successMessage,
        notificationEmail: dto.notificationEmail,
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
      include: formInclude,
    });
  }

  async update(id: string, dto: UpdateFormDto) {
    const form = await this.findOne(id);
    const projectId = dto.projectId ?? form.projectId;
    await this.ensureProjectExists(projectId);

    return this.prisma.$transaction(async (tx) => {
      await tx.formDefinition.update({
        where: { id },
        data: {
          projectId,
          name: dto.name,
          slug: dto.slug,
          status: dto.status,
          successMessage: dto.successMessage,
          notificationEmail: dto.notificationEmail,
        },
      });

      if (dto.fields) {
        await tx.formField.deleteMany({
          where: {
            formDefinitionId: id,
          },
        });

        if (dto.fields.length) {
          await tx.formField.createMany({
            data: dto.fields.map((field) => ({
              formDefinitionId: id,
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

      return tx.formDefinition.findUniqueOrThrow({
        where: { id },
        include: formInclude,
      });
    });
  }

  async listSubmissions(formId: string) {
    await this.findOne(formId);

    return this.prisma.formSubmission.findMany({
      where: {
        formDefinitionId: formId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async markSubmissionAsRead(submissionId: string) {
    const submission = await this.prisma.formSubmission.findUnique({
      where: {
        id: submissionId,
      },
    });

    if (!submission) {
      throw new NotFoundException('Submissao nao encontrada.');
    }

    return this.prisma.formSubmission.update({
      where: {
        id: submissionId,
      },
      data: {
        readAt: new Date(),
      },
    });
  }

  async submitPublicForm(
    projectCode: string,
    slug: string,
    dto: SubmitFormDto,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    const form = await this.prisma.formDefinition.findFirst({
      where: {
        slug,
        status: 'active',
        project: {
          code: projectCode,
        },
      },
      include: formInclude,
    });

    if (!form) {
      throw new NotFoundException('Formulario publico nao encontrado.');
    }

    const requiredFields = form.fields.filter((field) => field.required);
    const missingFields = requiredFields.filter((field) => {
      const value = dto.payloadJson[field.fieldKey];
      return value === undefined || value === null || value === '';
    });

    if (missingFields.length) {
      throw new BadRequestException(
        `Campos obrigatorios ausentes: ${missingFields.map((field) => field.fieldKey).join(', ')}.`,
      );
    }

    await this.prisma.formSubmission.create({
      data: {
        formDefinitionId: form.id,
        payloadJson: dto.payloadJson as Prisma.InputJsonValue,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
    });

    return {
      success: true,
      message: form.successMessage ?? 'Formulario enviado com sucesso.',
    };
  }

  async getPublicForm(projectCode: string, slug: string) {
    const form = await this.prisma.formDefinition.findFirst({
      where: {
        slug,
        status: 'active',
        project: {
          code: projectCode,
        },
      },
      include: {
        fields: {
          orderBy: {
            sortOrder: 'asc',
          },
        },
        project: {
          select: {
            id: true,
            code: true,
            name: true,
            publicTitle: true,
          },
        },
      },
    });

    if (!form) {
      throw new NotFoundException('Formulario publico nao encontrado.');
    }

    return form;
  }

  private async ensureProjectExists(projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: {
        id: projectId,
      },
      select: {
        id: true,
      },
    });

    if (!project) {
      throw new BadRequestException('Projeto informado nao existe.');
    }
  }
}
