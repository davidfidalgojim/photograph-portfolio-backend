import {
  Body,
  Patch,
  Delete,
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

import { EditImageDto } from './dto/edit-image.dto';

@Controller('events/:eventId/images')
export class EventImagesController {
  constructor(private readonly eventImagesService: EventImagesService) {}

  /*
   * Público.
   *
   * La página /event/:id puede
   * pedir las imágenes.
   */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin')
  adminImages(@Param('eventId', ParseIntPipe) id: number) {
    return this.eventImagesService.findByEvent(id, false);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  edit(@Param('eventId',ParseIntPipe) event: number,@Param('id',ParseIntPipe) id: number,@Body() dto: EditImageDto) {
    return this.eventImagesService.edit(event,id,dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  detach(@Param('eventId',ParseIntPipe) event: number,@Param('id',ParseIntPipe) id: number) {
    return this.eventImagesService.detach(event,id);
  }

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
