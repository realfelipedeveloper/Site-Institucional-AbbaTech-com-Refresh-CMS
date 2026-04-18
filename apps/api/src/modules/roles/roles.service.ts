import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignRolePermissionsDto } from './dto/assign-role-permissions.dto';
import { AssignRoleUsersDto } from './dto/assign-role-users.dto';
import { UpsertRoleSectionScopesDto } from './dto/upsert-role-section-scopes.dto';
import { permissionsCatalog } from './permissions.catalog';

@Injectable()
export class RolesService {
  constructor(private readonly prisma: PrismaService) {}

  findAllRoles() {
    return this.prisma.role.findMany({
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
        users: {
          include: {
            user: true,
          },
        },
        sectionScopes: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findRole(id: string) {
    const role = await this.prisma.role.findUnique({
      where: { id },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
        users: {
          include: {
            user: true,
          },
        },
        sectionScopes: true,
      },
    });

    if (!role) {
      throw new NotFoundException('Perfil nao encontrado.');
    }

    return role;
  }

  createRole(dto: CreateRoleDto) {
    return this.prisma.role.create({
      data: dto,
    });
  }

  async updateRole(id: string, dto: UpdateRoleDto) {
    await this.findRole(id);

    return this.prisma.role.update({
      where: { id },
      data: dto,
    });
  }

  findPermissions() {
    return this.prisma.permission.findMany({
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    });
  }

  async syncPermissionsCatalog() {
    await this.prisma.$transaction(
      permissionsCatalog.map((permission) =>
        this.prisma.permission.upsert({
          where: {
            code: permission.code,
          },
          update: {
            resource: permission.resource,
            action: permission.action,
            description: permission.description,
          },
          create: {
            code: permission.code,
            resource: permission.resource,
            action: permission.action,
            description: permission.description,
          },
        }),
      ),
    );

    return this.findPermissions();
  }

  async assignPermissions(id: string, dto: AssignRolePermissionsDto) {
    const role = await this.findRole(id);
    const permissionsCount = await this.prisma.permission.count({
      where: {
        id: {
          in: dto.permissionIds,
        },
      },
    });

    if (permissionsCount !== dto.permissionIds.length) {
      throw new BadRequestException('Uma ou mais permissoes informadas nao existem.');
    }

    await this.prisma.rolePermission.deleteMany({
      where: {
        roleId: id,
      },
    });

    await this.prisma.rolePermission.createMany({
      data: dto.permissionIds.map((permissionId) => ({
        roleId: id,
        permissionId,
      })),
    });

    return this.findRole(role.id);
  }

  async assignUsers(id: string, dto: AssignRoleUsersDto) {
    const role = await this.findRole(id);
    const usersCount = await this.prisma.user.count({
      where: {
        id: {
          in: dto.userIds,
        },
        projectId: role.projectId,
      },
    });

    if (usersCount !== dto.userIds.length) {
      throw new BadRequestException('Um ou mais usuarios nao pertencem ao projeto do perfil.');
    }

    await this.prisma.userRole.deleteMany({
      where: {
        roleId: id,
      },
    });

    await this.prisma.userRole.createMany({
      data: dto.userIds.map((userId) => ({
        roleId: id,
        userId,
      })),
    });

    return this.findRole(role.id);
  }

  async upsertSectionScopes(id: string, dto: UpsertRoleSectionScopesDto) {
    const role = await this.findRole(id);
    const sectionsCount = await this.prisma.section.count({
      where: {
        id: {
          in: dto.scopes.map((scope) => scope.sectionId),
        },
        projectId: role.projectId,
      },
    });

    if (sectionsCount !== dto.scopes.length) {
      throw new BadRequestException('Uma ou mais secoes nao pertencem ao projeto do perfil.');
    }

    await this.prisma.roleSectionScope.deleteMany({
      where: {
        roleId: id,
      },
    });

    await this.prisma.roleSectionScope.createMany({
      data: dto.scopes.map((scope) => ({
        roleId: id,
        sectionId: scope.sectionId,
        canManage: scope.canManage,
        canPublish: scope.canPublish,
      })),
    });

    return this.findRole(role.id);
  }
}
