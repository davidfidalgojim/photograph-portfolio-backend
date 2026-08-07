import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateEventImageDto {
  @IsString()
  asset_id: string;

  @IsString()
  public_id: string;

  @IsString()
  secure_url: string;

  @IsInt()
  @Min(1)
  width: number;

  @IsInt()
  @Min(1)
  height: number;

  @IsString()
  format: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  bytes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  sort_order?: number;
}
