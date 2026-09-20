import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';

import { EquipmentType } from '../equipment.entity';

export class CreateEquipmentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsEnum(EquipmentType)
  type: EquipmentType;
}
