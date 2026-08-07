import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({name: 'categories'})

export class Category {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    length: 100,
  })
  name_esp: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  name_eng: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  lucide_icon: string;
}
