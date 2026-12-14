import { IsOptional, IsString, IsUUID, Matches, MaxLength } from 'class-validator';

export class PageViewDto {
  @IsUUID('4') visitor: string;
  @IsUUID('4') session: string;
  @IsUUID('4') view: string;

  @Matches(/^(?:\/|\/(?:clasica|events)|\/(?:topic|event|reportajes)\/[1-9]\d{0,9})$/)
  path: string;

  @IsOptional()
  @Matches(/^[a-z0-9.-]+$/i)
  @MaxLength(120)
  referrer?: string;

  @IsOptional() @IsString() @MaxLength(120) source?: string;
  @IsOptional() @IsString() @MaxLength(80) medium?: string;
  @IsOptional() @IsString() @MaxLength(120) campaign?: string;

  @IsOptional()
  @Matches(/^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/i)
  @MaxLength(24)
  language?: string;
}
