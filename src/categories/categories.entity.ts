import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';

import { EventEntity } from '../events/events.entity';

@Entity({
  name: 'categories',
})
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

  @ManyToMany(() => EventEntity, (event) => event.categories)
  events: EventEntity[];
}
