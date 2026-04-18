import { IsObject } from 'class-validator';

export class SubmitFormDto {
  @IsObject()
  payloadJson!: Record<string, unknown>;
}
