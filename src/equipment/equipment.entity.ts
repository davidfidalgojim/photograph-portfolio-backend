import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum EquipmentType {
  CAMERA = 'camera',
  OBJECTIVE = 'objective',
}

@Entity({
  name: 'equipment',
})
export class EquipmentEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    length: 100,
  })
  name: string;

  @Column({
    type: 'enum',
    enum: EquipmentType,
  })
  type: EquipmentType;
}
