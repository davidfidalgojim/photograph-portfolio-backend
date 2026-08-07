import {
  Body,
  Controller,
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

import { EventEntity } from './events.entity';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';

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
    return this.eventsService.findNearest(limit);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe)
    id: number,
  ): Promise<EventEntity> {
    return await this.eventsService.findOne(id);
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
