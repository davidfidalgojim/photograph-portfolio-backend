import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsIn,
  IsArray,
  IsInt,
  Min,
  Max,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';

export class EditorialSettingsDto {
  @IsOptional() @IsIn(['automatic', 'manual']) landingReportMode?: 'automatic' | 'manual';
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(1000)
  @IsInt({ each: true })
  @Min(1, { each: true })
  landingReportIds?: number[];
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(100)
  @IsInt({ each: true })
  @Min(1, { each: true })
  pinnedReportIds?: number[];
  @IsOptional() @IsInt() @Min(0) @Max(100) latestReportCount?: number;
  @IsOptional() @IsInt() @Min(1) @Max(8) latestReportColumns?: number;
  @IsOptional() @IsString() @MaxLength(100) heroEyebrow?: string;
  @IsOptional() @IsString() @MaxLength(150) heroTitle?: string;
  @IsOptional() @IsString() @MaxLength(500) heroDescription?: string;
  @IsOptional() @IsString() @MaxLength(100) contactTitle?: string;
  @IsOptional() @IsString() @MaxLength(500) contactIntro?: string;
  @IsOptional()
  @IsArray()
  @ArrayMinSize(6)
  @ArrayMaxSize(6)
  @IsInt({ each: true })
  @Min(0, { each: true })
  featuredSlots?: number[];
  @IsOptional() @IsString() @MaxLength(100) aboutTitle?: string;
  @IsOptional() @IsString() @MaxLength(150) aboutName?: string;
  @IsOptional() @IsString() @MaxLength(8000) biography?: string;
  @IsOptional() @IsString() @MaxLength(2400) experience?: string;
  @IsOptional() @IsString() @MaxLength(2400) specialties?: string;
  @IsOptional() @IsString() @MaxLength(2400) coverage?: string;
  @IsOptional() @IsString() @MaxLength(2400) services?: string;
  @IsOptional()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(1000)
  portrait?: string | null;
  @IsOptional() @IsString() @MaxLength(180) seoDescription?: string;
}
