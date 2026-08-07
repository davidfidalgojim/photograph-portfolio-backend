import { Module } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';

import { EventImagesController } from './event-images.controller';

import { EventImagesService } from './event-images.service';

import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { EventImageEntity } from './event_images.entity';
import { EventEntity } from '../events/events.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EventEntity, EventImageEntity])],

  controllers: [EventImagesController],

  providers: [EventImagesService, CloudinaryService],

  exports: [EventImagesService],
})
export class EventImagesModule {}
