import { Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { EventEntity } from './events.entity';

import { CreateEventDto } from './dto/create-event.dto';

import { UpdateEventDto } from './dto/update-event.dto';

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

  async findByMonth(month: string): Promise<EventEntity[]> {
    const [yearString, monthString] = month.split('-');

    const year = Number(yearString);

    const monthNumber = Number(monthString);

    const startDate = `${year}-${String(monthNumber).padStart(2, '0')}-01`;

    const nextMonth = monthNumber === 12 ? 1 : monthNumber + 1;

    const nextMonthYear = monthNumber === 12 ? year + 1 : year;

    const endDate = `${nextMonthYear}-${String(nextMonth).padStart(2, '0')}-01`;

    return await this.eventsRepository
      .createQueryBuilder('event')
      .where('event.event_date >= :startDate', {
        startDate,
      })
      .andWhere('event.event_date < :endDate', {
        endDate,
      })
      .orderBy('event.event_date', 'ASC')
      .addOrderBy('event.id', 'ASC')
      .getMany();
  }

  async findNearest(limit = 3): Promise<EventEntity[]> {
    const safeLimit = Math.min(Math.max(limit, 1), 10);

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, '0');

    const day = String(today.getDate()).padStart(2, '0');

    const todayString = `${year}-${month}-${day}`;

    const futureEvents = await this.eventsRepository
      .createQueryBuilder('event')
      .where('event.event_date >= :today', {
        today: todayString,
      })
      .orderBy('event.event_date', 'ASC')
      .take(safeLimit)
      .getMany();

    const pastEvents = await this.eventsRepository
      .createQueryBuilder('event')
      .where('event.event_date < :today', {
        today: todayString,
      })
      .orderBy('event.event_date', 'DESC')
      .take(safeLimit)
      .getMany();

    return [...futureEvents, ...pastEvents]
      .sort((eventA, eventB) => {
        const distanceA = Math.abs(
          new Date(eventA.event_date).getTime() -
            new Date(todayString).getTime(),
        );

        const distanceB = Math.abs(
          new Date(eventB.event_date).getTime() -
            new Date(todayString).getTime(),
        );

        return distanceA - distanceB;
      })
      .slice(0, safeLimit);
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
