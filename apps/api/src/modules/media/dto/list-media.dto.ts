import { IsOptional, IsUUID } from 'class-validator';

export class ListMediaDto {
  @IsOptional()
  @IsUUID()
  projectId?: string;
}
