import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  @MaxLength(100)
  name_esp: string;

  @IsString()
  @MaxLength(100)
  name_eng: string;

  @IsOptional()
  @IsBoolean()
  isOnLanding?: boolean;
}
