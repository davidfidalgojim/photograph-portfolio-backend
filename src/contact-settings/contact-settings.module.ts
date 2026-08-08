import { Module } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';

import { ContactSettingsEntity } from './contact-settings.entity';

import { ContactSettingsService } from './contact-settings.service';

import { ContactSettingsController } from './contact-settings.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ContactSettingsEntity])],

  controllers: [ContactSettingsController],

  providers: [ContactSettingsService],

  exports: [ContactSettingsService],
})
export class ContactSettingsModule {}
