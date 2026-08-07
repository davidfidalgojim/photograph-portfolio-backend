import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EventImageEntity } from '../event-images/event_images.entity';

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

  @OneToMany(() => EventImageEntity, (image) => image.event)
  images: EventImageEntity[];

  @CreateDateColumn({
    type: 'timestamp',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
  })
  updated_at: Date;
}
