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

  /*
   * =========================================================
   * Images
   * =========================================================
   */

  @OneToMany(() => EventImageEntity, (image) => image.event)
  images: EventImageEntity[];

  /*
   * =========================================================
   * Front page
   * =========================================================
   */

  @OneToOne(() => EventImageEntity, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    name: 'front_page_image_id',
  })
  front_page: EventImageEntity | null;

  /*
   * =========================================================
   * Categories
   * =========================================================
   *
   * Event <-> Category
   *
   * La tabla intermedia será:
   *
   * event_categories
   *
   * event_id
   * category_id
   */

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

  @CreateDateColumn({
    type: 'timestamp',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
  })
  updated_at: Date;
}
