import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateSectionDto {
  @IsUUID()
  projectId!: string;

  @IsOptional()
  @IsUUID()
  parentId?: string;

  @IsString()
  name!: string;

  @IsString()
  primarySlug!: string;

  @IsOptional()
  @IsString({ each: true })
  slugAliases?: string[];

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  menuLabel?: string;

  @IsOptional()
  @IsBoolean()
  showInMenu?: boolean;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsUUID()
  coverMediaId?: string;
}
