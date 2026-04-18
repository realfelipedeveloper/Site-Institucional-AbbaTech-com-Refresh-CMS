import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class ForgotPasswordDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  projectCode!: string;

  @IsEmail()
  @MaxLength(255)
  email!: string;
}
