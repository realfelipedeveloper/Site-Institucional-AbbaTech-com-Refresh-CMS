import { IsOptional, IsUUID } from 'class-validator';

export class ListFormsDto {
  @IsOptional()
  @IsUUID()
  projectId?: string;
}
