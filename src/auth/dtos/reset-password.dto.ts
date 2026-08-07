import { IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  token: string;

  @IsString()
  password: string;

  @IsString()
  repeatPassword: string;
}
