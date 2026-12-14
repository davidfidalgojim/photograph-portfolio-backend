import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
export class ReportsQueryDto {
  @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @IsInt() @Type(() => Number) @Min(1) category?: number;
  @IsOptional() @IsString() @MaxLength(180) q?: string;
  @IsIn(['asc', 'desc']) order: 'asc' | 'desc' = 'desc';
}
