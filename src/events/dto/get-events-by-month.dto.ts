import { IsString, Matches } from 'class-validator';

export class GetEventsByMonthDto {
  @IsString()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'month debe tener formato YYYY-MM',
  })
  month: string;
}
