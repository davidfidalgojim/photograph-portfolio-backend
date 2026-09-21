import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { EventEntity } from './events.entity';
import { EventImagesModule } from '../event-images/event-images.module';
import { Category } from '../categories/categories.entity';
import { EquipmentModule } from '../equipment/equipment.module';
import { EquipmentEntity } from '../equipment/equipment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([EventEntity, Category, EquipmentEntity]),
    EventImagesModule,
    EquipmentModule,
  ],
  controllers: [EventsController],
  providers: [EventsService],
  exports: [EventsService],
})
export class EventsModule {}
