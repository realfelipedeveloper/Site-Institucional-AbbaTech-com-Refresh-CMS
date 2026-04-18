import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { ContentTypeFieldDto } from './content-type-field.dto';

export class CreateContentTypeDto {
  @IsUUID()
  projectId!: string;

  @IsString()
  name!: string;

  @IsString()
  slug!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsBoolean()
  supportsListing?: boolean;

  @IsOptional()
  @IsBoolean()
  supportsDetail?: boolean;

  @IsOptional()
  @IsBoolean()
  supportsExpiration?: boolean;

  @IsOptional()
  @IsBoolean()
  supportsTags?: boolean;

  @IsOptional()
  @IsBoolean()
  supportsFeaturedImage?: boolean;

  @IsOptional()
  @IsBoolean()
  supportsGallery?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ContentTypeFieldDto)
  fields?: ContentTypeFieldDto[];
}
