import { IsDateString, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title_esp: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title_eng: string;

  @IsString()
  @IsNotEmpty()
  description_esp: string;

  @IsString()
  @IsNotEmpty()
  description_eng: string;

  @IsDateString()
  @IsNotEmpty()
  event_date: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  location: string;
}
