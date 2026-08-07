import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class UpdateUserProfileDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  surname: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  username: string;

  @IsEmail()
  @MaxLength(160)
  email: string;
}
