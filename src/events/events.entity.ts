import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { EventImageEntity } from '../event-images/event_images.entity';
import { Category } from '../categories/categories.entity';
import { EquipmentEntity } from '../equipment/equipment.entity';

@Entity('events')
export class EventEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    length: 255,
  })
  title_esp: string;

  @Column({
    type: 'varchar',
    length: 255,
  })
  title_eng: string;

  @Column({
    type: 'text',
  })
  description_esp: string;

  @Column({
    type: 'text',
  })
  description_eng: string;

  @Column({
    type: 'date',
  })
  event_date: Date;

  @Column({
    type: 'varchar',
    length: 255,
  })
  location: string;

  @Column({
    type: 'boolean',
    default: true,
  })
  is_selected: boolean;

  @Column({ default: true })
  is_published: boolean;

  @Column({ type: 'datetime', nullable: true })
  published_at: Date | null;

  @Column({ default: 0 })
  featured_order: number;

  @Column({ type: 'varchar', length: 180, nullable: true })
  slug: string | null;

  @Column({ type: 'text', nullable: true })
  introduction: string | null;

  @OneToMany(() => EventImageEntity, (image) => image.event)
  images: EventImageEntity[];

  @OneToOne(() => EventImageEntity, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    name: 'front_page_image_id',
  })
  front_page: EventImageEntity | null;

  @ManyToMany(() => Category, (category) => category.events)
  @JoinTable({
    name: 'event_categories',

    joinColumn: {
      name: 'event_id',
      referencedColumnName: 'id',
    },

    inverseJoinColumn: {
      name: 'category_id',
      referencedColumnName: 'id',
    },
  })
  categories: Category[];

  @ManyToMany(() => EquipmentEntity)
  @JoinTable({
    name: 'event_equipment',

    joinColumn: {
      name: 'event_id',
      referencedColumnName: 'id',
    },

    inverseJoinColumn: {
      name: 'equipment_id',
      referencedColumnName: 'id',
    },
  })
  equipment: EquipmentEntity[];

  @CreateDateColumn({
    type: 'timestamp',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
  })
  updated_at: Date;
}
