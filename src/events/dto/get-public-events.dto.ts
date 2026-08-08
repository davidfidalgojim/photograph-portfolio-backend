import { Type } from 'class-transformer';

import { IsInt, IsOptional, Min } from 'class-validator';

export class GetPublicEventsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId?: number;
}
