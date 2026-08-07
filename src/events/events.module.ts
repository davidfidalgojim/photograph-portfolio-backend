import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { EventEntity } from './events.entity';
import { EventImagesModule } from '../event-images/event-images.module';

@Module({
  imports: [TypeOrmModule.forFeature([EventEntity]), EventImagesModule],
  controllers: [EventsController],
  providers: [EventsService],
  exports: [EventsService],
})
export class EventsModule {}
