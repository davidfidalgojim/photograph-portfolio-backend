import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
export class EditImageDto {
  @IsOptional() @IsInt() @Min(0) featured_order?: number | null;
  @IsOptional() @IsString() @MaxLength(255) alt_esp?: string;
  @IsOptional() @IsInt() @Min(0) sort_order?: number;
}
