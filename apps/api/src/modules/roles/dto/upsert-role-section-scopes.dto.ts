import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsUUID,
  ValidateNested,
} from 'class-validator';

class RoleSectionScopeItemDto {
  @IsUUID()
  sectionId!: string;

  @IsBoolean()
  canManage!: boolean;

  @IsBoolean()
  canPublish!: boolean;
}

export class UpsertRoleSectionScopesDto {
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => RoleSectionScopeItemDto)
  scopes!: RoleSectionScopeItemDto[];
}
