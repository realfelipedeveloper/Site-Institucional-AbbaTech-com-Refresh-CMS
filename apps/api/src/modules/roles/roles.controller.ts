import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthorizationGuard } from '../../common/auth/authorization.guard';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { RequirePermissions } from '../../common/auth/permissions.decorator';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignRolePermissionsDto } from './dto/assign-role-permissions.dto';
import { AssignRoleUsersDto } from './dto/assign-role-users.dto';
import { UpsertRoleSectionScopesDto } from './dto/upsert-role-section-scopes.dto';

@UseGuards(JwtAuthGuard, AuthorizationGuard)
@Controller()
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @RequirePermissions('role.read')
  @Get('roles')
  findAllRoles() {
    return this.rolesService.findAllRoles();
  }

  @RequirePermissions('role.read')
  @Get('roles/:id')
  findRole(@Param('id') id: string) {
    return this.rolesService.findRole(id);
  }

  @RequirePermissions('role.manage')
  @Post('roles')
  createRole(@Body() dto: CreateRoleDto) {
    return this.rolesService.createRole(dto);
  }

  @RequirePermissions('role.manage')
  @Patch('roles/:id')
  updateRole(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    return this.rolesService.updateRole(id, dto);
  }

  @RequirePermissions('permission.read')
  @Get('permissions')
  findPermissions() {
    return this.rolesService.findPermissions();
  }

  @RequirePermissions('role.manage')
  @Post('permissions/sync')
  syncPermissionsCatalog() {
    return this.rolesService.syncPermissionsCatalog();
  }

  @RequirePermissions('role.manage')
  @Post('roles/:id/permissions')
  assignPermissions(@Param('id') id: string, @Body() dto: AssignRolePermissionsDto) {
    return this.rolesService.assignPermissions(id, dto);
  }

  @RequirePermissions('role.manage')
  @Post('roles/:id/users')
  assignUsers(@Param('id') id: string, @Body() dto: AssignRoleUsersDto) {
    return this.rolesService.assignUsers(id, dto);
  }

  @RequirePermissions('role.manage')
  @Post('roles/:id/section-scopes')
  upsertSectionScopes(
    @Param('id') id: string,
    @Body() dto: UpsertRoleSectionScopesDto,
  ) {
    return this.rolesService.upsertSectionScopes(id, dto);
  }
}
