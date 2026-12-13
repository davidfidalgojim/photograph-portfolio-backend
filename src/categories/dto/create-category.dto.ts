import { IsInt, IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @IsOptional()
  @IsInt()
  display_order?: number;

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
