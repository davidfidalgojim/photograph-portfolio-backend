import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('hero_photos')
export class HeroPhoto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'image_url',
    type: 'varchar',
    length: 500,
  })
  imageUrl: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  alt: string | null;

  @Column({
    name: 'sort_order',
    type: 'int',
    default: 0,
  })
  sortOrder: number;

  @Column({
    type: 'boolean',
    default: true,
  })
  enabled: boolean;

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt: Date;
}
