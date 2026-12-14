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
    type: 'boolean',
    default: false,
  })
  isOnLanding: boolean;

  @Column({
    type: 'varchar',
    length: 1000,
    nullable: true,
  })
  coverImageUrl: string | null;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  coverPublicId: string | null;

  @Column({ default: 0 })
  display_order: number;

  @ManyToMany(() => EventEntity, (event) => event.categories)
  events: EventEntity[];
}
