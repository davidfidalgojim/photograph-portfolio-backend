import {
  Body,
  Controller, Header,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { EventsService } from './events.service';

import { CreateEventDto } from './dto/create-event.dto';

import { UpdateEventDto } from './dto/update-event.dto';

import { GetEventsByMonthDto } from './dto/get-events-by-month.dto';

import { GetPublicEventsDto } from './dto/get-public-events.dto';

import { EventEntity } from './events.entity';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';

import { ReportsQueryDto } from './dto/reports-query.dto';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  async create(
    @Body()
    createEventDto: CreateEventDto,
  ): Promise<EventEntity> {
    return await this.eventsService.create(createEventDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get()
  async findAll(): Promise<EventEntity[]> {
    return await this.eventsService.findAll();
  }

  /*
   * =========================================================
   * Public gallery
   * =========================================================
   *
   * GET /api/events/gallery
   *
   * GET /api/events/gallery?categoryId=3
   */

  @Get('gallery')
  async findPublicGallery(
    @Query()
    query: GetPublicEventsDto,
  ): Promise<EventEntity[]> {
    return await this.eventsService.findPublicGallery(query.categoryId);
  }

  @Get('reports')
  reports(@Query() params:ReportsQueryDto) {return this.eventsService.reports(params);}

  @Get('sitemap.xml')
  @Header('Content-Type','application/xml; charset=utf-8')
  sitemap(){return this.eventsService.sitemap();}

  @Get('calendar')
  async findByMonth(
    @Query()
    query: GetEventsByMonthDto,
  ): Promise<EventEntity[]> {
    return await this.eventsService.findByMonth(query.month);
  }

  @Get('nearest')
  async findNearest(
    @Query('limit', new DefaultValuePipe(3), ParseIntPipe)
    limit: number,
  ): Promise<EventEntity[]> {
    return await this.eventsService.findNearest(limit);
  }

  @Get('selected-work')
  async findSelectedWork(
    @Query('limit', new DefaultValuePipe(6), ParseIntPipe)
    limit: number,
  ): Promise<EventEntity[]> {
    return await this.eventsService.findSelectedWork(limit);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch(':id/front-page/:imageId')
  async setFrontPage(
    @Param('id', ParseIntPipe)
    id: number,

    @Param('imageId', ParseIntPipe)
    imageId: number,
  ): Promise<EventEntity> {
    return await this.eventsService.setFrontPage(id, imageId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id/front-page')
  async removeFrontPage(
    @Param('id', ParseIntPipe)
    id: number,
  ): Promise<EventEntity> {
    return await this.eventsService.removeFrontPage(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/photo-count')
  photoCount() {return this.eventsService.countPhotos();}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/:id')
  adminDetail(@Param('id', ParseIntPipe) id: number) {
    return this.eventsService.findOne(id);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe)
    id: number,
  ): Promise<EventEntity> {
    return await this.eventsService.findOne(id, true);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe)
    id: number,

    @Body()
    updateEventDto: UpdateEventDto,
  ): Promise<EventEntity> {
    return await this.eventsService.update(id, updateEventDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseIntPipe)
    id: number,
  ): Promise<void> {
    await this.eventsService.remove(id);
  }
}
