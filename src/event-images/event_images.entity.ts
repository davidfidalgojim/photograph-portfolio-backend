import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EventEntity } from '../events/events.entity';

@Entity('event_images')
export class EventImageEntity {
  @Column({ type: 'int', nullable: true })
  featured_order: number | null;

  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => EventEntity, (event) => event.images, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'event_id',
  })
  event: EventEntity;

  @Column({
    type: 'varchar',
    length: 255,
    unique: true,
  })
  asset_id: string;

  @Column({
    type: 'varchar',
    length: 500,
    unique: true,
  })
  public_id: string;

  @Column({
    type: 'text',
  })
  secure_url: string;

  @Column({
    type: 'integer',
  })
  width: number;

  @Column({
    type: 'integer',
  })
  height: number;

  @Column({
    type: 'varchar',
    length: 30,
  })
  format: string;

  @Column({
    type: 'integer',
    nullable: true,
  })
  bytes: number | null;

  @Column({
    type: 'integer',
    default: 0,
  })
  sort_order: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  alt_esp: string | null;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  alt_eng: string | null;

  @CreateDateColumn({
    type: 'timestamp',
  })
  created_at: Date;
}
