import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class UpdateCategoryCoverDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  publicId: string;
}
