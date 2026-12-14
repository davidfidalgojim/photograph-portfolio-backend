import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import type { EditorialSettingsDto } from './dto/editorial-settings.dto';

@Entity({
  name: 'contact_settings',
})
export class ContactSettingsEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    length: 255,
  })
  email: string;

  @Column({ type: 'simple-json', nullable: true })
  editorial: EditorialSettingsDto | null;

  @CreateDateColumn({
    type: 'timestamp',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
  })
  updated_at: Date;
}
