import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name_esp: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name_eng: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  lucide_icon: string;
}
