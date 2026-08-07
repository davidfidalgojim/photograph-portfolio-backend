import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class CompleteUpmProfileDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 80)
  name: string;

  @IsString()
  @IsNotEmpty()
  @Length(2, 120)
  surname: string;

  @IsString()
  @IsNotEmpty()
  @Length(3, 80)
  @Matches(/^[a-zA-Z0-9._-]+$/)
  username: string;

  @IsEmail()
  @IsNotEmpty()
  @Matches(/^[^@]+@(?!upm(?:\.|$))(?!alumnos\.upm(?:\.|$)).+$/i, {
    message: 'EMAIL_CANNOT_BE_UPM',
  })
  email: string;

  @IsEmail()
  @IsNotEmpty()
  upmEmail: string;
}
