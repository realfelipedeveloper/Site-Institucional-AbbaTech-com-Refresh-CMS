import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { PrismaService } from '../../database/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { AssignUserRolesDto } from './dto/assign-user-roles.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      include: {
        project: true,
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        project: true,
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
        profile: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario nao encontrado.');
    }

    return user;
  }

  async create(dto: CreateUserDto) {
    const passwordHash = await hash(dto.password, 12);

    return this.prisma.user.create({
      data: {
        projectId: dto.projectId,
        name: dto.name,
        email: dto.email,
        username: dto.username,
        passwordHash,
        status: 'pending',
      },
    });
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findOne(id);

    return this.prisma.user.update({
      where: { id },
      data: dto,
    });
  }

  async updateStatus(id: string, dto: UpdateUserStatusDto) {
    await this.findOne(id);

    return this.prisma.user.update({
      where: { id },
      data: {
        status: dto.status,
      },
    });
  }

  async assignRoles(id: string, dto: AssignUserRolesDto) {
    const user = await this.findOne(id);
    const roleIds = dto.roleIds ?? [];

    if (roleIds.length) {
      const rolesCount = await this.prisma.role.count({
        where: {
          id: {
            in: roleIds,
          },
          projectId: user.projectId,
        },
      });

      if (rolesCount !== roleIds.length) {
        throw new BadRequestException(
          'Um ou mais perfis nao pertencem ao mesmo projeto do usuario.',
        );
      }
    }

    await this.prisma.userRole.deleteMany({
      where: {
        userId: id,
      },
    });

    if (roleIds.length) {
      await this.prisma.userRole.createMany({
        data: roleIds.map((roleId) => ({
          userId: id,
          roleId,
        })),
      });
    }

    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.user.delete({
      where: { id },
    });

    return { success: true };
  }
}
