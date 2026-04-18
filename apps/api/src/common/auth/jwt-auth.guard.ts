import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { PrismaService } from '../../database/prisma.service';
import { AuthenticatedUser } from './authenticated-user.type';

type RequestWithUser = Request & {
  user?: AuthenticatedUser;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token ausente.');
    }

    const token = authHeader.slice('Bearer '.length);

    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        projectId: string;
        projectCode: string;
        email: string;
      }>(token);

      const user = await this.prisma.user.findUnique({
        where: {
          id: payload.sub,
        },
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
                  sectionScopes: true,
                },
              },
            },
          },
        },
      });

      if (!user || user.projectId !== payload.projectId) {
        throw new UnauthorizedException('Usuario do token nao encontrado.');
      }

      request.user = {
        sub: user.id,
        projectId: user.projectId,
        projectCode: user.project.code,
        email: user.email,
        roles: user.roles.map((item) => item.role.code),
        permissions: Array.from(
          new Set(
            user.roles.flatMap((item) =>
              item.role.permissions.map((permissionItem) => permissionItem.permission.code),
            ),
          ),
        ),
        sectionScopes: user.roles.flatMap((item) =>
          item.role.sectionScopes.map((scope) => ({
            sectionId: scope.sectionId,
            canManage: scope.canManage,
            canPublish: scope.canPublish,
          })),
        ),
      };

      return true;
    } catch {
      throw new UnauthorizedException('Token invalido.');
    }
  }
}
