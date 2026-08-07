import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';

import { EventImagesService } from './event-images.service';

import { CreateEventImageDto } from './dto/create-event-image.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';
import { EventImageEntity } from './event_images.entity';

@Controller('events/:eventId/images')
export class EventImagesController {
  constructor(private readonly eventImagesService: EventImagesService) {}

  /*
   * Público.
   *
   * La página /event/:id puede
   * pedir las imágenes.
   */
  @Get()
  async findByEvent(
    @Param('eventId', ParseIntPipe)
    eventId: number,
  ): Promise<EventImageEntity[]> {
    return this.eventImagesService.findByEvent(eventId);
  }

  /*
   * Solo admin puede obtener
   * una firma para subir.
   */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('signature')
  async createSignature(
    @Param('eventId', ParseIntPipe)
    eventId: number,
  ) {
    return this.eventImagesService.createUploadSignature(eventId);
  }

  /*
   * Después de subir a Cloudinary
   * guardamos sus datos en PostgreSQL.
   */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  async create(
    @Param('eventId', ParseIntPipe)
    eventId: number,

    @Body()
    dto: CreateEventImageDto,
  ): Promise<EventImageEntity> {
    return this.eventImagesService.create(eventId, dto);
  }
}
