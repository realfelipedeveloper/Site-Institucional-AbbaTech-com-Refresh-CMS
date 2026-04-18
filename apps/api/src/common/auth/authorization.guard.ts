import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  REQUIRED_PERMISSIONS_KEY,
} from './permissions.decorator';
import {
  REQUIRED_SECTION_SCOPE_KEY,
  SectionScopeRequirement,
} from './section-scope.decorator';
import { AuthenticatedUser } from './authenticated-user.type';

type RequestWithUser = {
  user?: AuthenticatedUser;
  body?: Record<string, unknown>;
  params?: Record<string, string>;
  query?: Record<string, string>;
};

const SUPERUSER_ROLE_CODES = new Set(['administrator', 'admin', 'refresh_admin']);

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Usuario autenticado ausente no contexto.');
    }

    if (user.roles.some((role) => SUPERUSER_ROLE_CODES.has(role))) {
      return true;
    }

    const requiredPermissions =
      this.reflector.getAllAndOverride<string[]>(REQUIRED_PERMISSIONS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    if (
      requiredPermissions.length &&
      !requiredPermissions.every((permission) => user.permissions.includes(permission))
    ) {
      throw new ForbiddenException('Permissoes insuficientes para executar esta acao.');
    }

    const sectionScopeRequirement =
      this.reflector.getAllAndOverride<SectionScopeRequirement>(
        REQUIRED_SECTION_SCOPE_KEY,
        [context.getHandler(), context.getClass()],
      );

    if (sectionScopeRequirement) {
      const sectionId = this.resolveSectionId(request, sectionScopeRequirement);

      if (!sectionId) {
        throw new ForbiddenException('Secao alvo nao informada para validar o escopo.');
      }

      const allowed = user.sectionScopes.some((scope) => {
        if (scope.sectionId !== sectionId) {
          return false;
        }

        return sectionScopeRequirement.mode === 'publish'
          ? scope.canPublish
          : scope.canManage;
      });

      if (!allowed) {
        throw new ForbiddenException('Usuario sem escopo suficiente para a secao informada.');
      }
    }

    return true;
  }

  private resolveSectionId(
    request: RequestWithUser,
    requirement: SectionScopeRequirement,
  ): string | undefined {
    const source = requirement.source ?? 'body';
    const key = requirement.key ?? 'sectionId';

    const container =
      source === 'param'
        ? request.params
        : source === 'query'
          ? request.query
          : request.body;

    const value = container?.[key];

    return typeof value === 'string' ? value : undefined;
  }
}
