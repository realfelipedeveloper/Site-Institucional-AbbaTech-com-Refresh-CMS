import { IsArray, IsUUID } from 'class-validator';

export class AssignUserRolesDto {
  @IsArray()
  @IsUUID('4', { each: true })
  roleIds!: string[];
}
