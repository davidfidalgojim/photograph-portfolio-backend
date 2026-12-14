import {
  Matches,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateEventDto {
  @IsOptional()
  @IsString()
  @MaxLength(180)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(2400)
  introduction?: string;
  @IsOptional()
  @IsBoolean()
  is_published?: boolean;

  @IsOptional()
  @IsDateString()
  published_at?: string;

  @IsOptional()
  @IsInt()
  featured_order?: number;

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

  @IsOptional()
  @IsBoolean()
  is_selected?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({
    each: true,
  })
  category_ids?: number[];

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({
    each: true,
  })
  equipment_ids?: number[];
}
