import { Module } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';

import { EventImagesController } from './event-images.controller';

import { EventImagesService } from './event-images.service';

import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { EventImageEntity } from './event_images.entity';
import { EventEntity } from '../events/events.entity';

import { PortfolioController } from './portfolio.controller';

@Module({
  imports: [CloudinaryModule, TypeOrmModule.forFeature([EventEntity, EventImageEntity])],

  controllers: [PortfolioController, EventImagesController],

  providers: [EventImagesService],

  exports: [EventImagesService],
})
export class EventImagesModule {}
