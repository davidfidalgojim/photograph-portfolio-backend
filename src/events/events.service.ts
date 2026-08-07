import { Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { CreateEventDto } from './dto/create-event.dto';

import { UpdateEventDto } from './dto/update-event.dto';
import { EventEntity } from './events.entity';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(EventEntity)
    private readonly eventsRepository: Repository<EventEntity>,
  ) {}

  async create(createEventDto: CreateEventDto): Promise<EventEntity> {
    const event = this.eventsRepository.create({
      ...createEventDto,

      event_date: new Date(createEventDto.event_date),
    });

    return await this.eventsRepository.save(event);
  }

  async findAll(): Promise<EventEntity[]> {
    return await this.eventsRepository.find({
      order: {
        event_date: 'DESC',
      },
    });
  }

  async findOne(id: number): Promise<EventEntity> {
    const event = await this.eventsRepository.findOne({
      where: {
        id,
      },
    });

    if (!event) {
      throw new NotFoundException(`No se ha encontrado el evento con ID ${id}`);
    }

    return event;
  }

  async update(
    id: number,
    updateEventDto: UpdateEventDto,
  ): Promise<EventEntity> {
    const event = await this.findOne(id);

    if (updateEventDto.title_esp !== undefined) {
      event.title_esp = updateEventDto.title_esp;
    }

    if (updateEventDto.title_eng !== undefined) {
      event.title_eng = updateEventDto.title_eng;
    }

    if (updateEventDto.description_esp !== undefined) {
      event.description_esp = updateEventDto.description_esp;
    }

    if (updateEventDto.description_eng !== undefined) {
      event.description_eng = updateEventDto.description_eng;
    }

    if (updateEventDto.event_date !== undefined) {
      event.event_date = new Date(updateEventDto.event_date);
    }

    if (updateEventDto.location !== undefined) {
      event.location = updateEventDto.location;
    }

    return await this.eventsRepository.save(event);
  }

  async remove(id: number): Promise<void> {
    const event = await this.findOne(id);

    await this.eventsRepository.remove(event);
  }
}
