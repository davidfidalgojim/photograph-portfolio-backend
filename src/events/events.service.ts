import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { In, Repository } from 'typeorm';

import { EventEntity } from './events.entity';

import { Category } from '../categories/categories.entity';

import { EquipmentEntity } from '../equipment/equipment.entity';

import { CreateEventDto } from './dto/create-event.dto';

import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(EventEntity)
    private readonly eventsRepository: Repository<EventEntity>,

    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,

    @InjectRepository(EquipmentEntity)
    private readonly equipmentRepository: Repository<EquipmentEntity>,
  ) {}

  /*
   * =========================================================
   * Resolve categories
   * =========================================================
   */

  private async findCategoriesByIds(
    categoryIds: number[],
  ): Promise<Category[]> {
    if (categoryIds.length === 0) {
      return [];
    }

    const uniqueIds = [...new Set(categoryIds)];

    const categories = await this.categoriesRepository.find({
      where: {
        id: In(uniqueIds),
      },
    });

    if (categories.length !== uniqueIds.length) {
      const foundIds = new Set(categories.map((category) => category.id));

      const missingIds = uniqueIds.filter((id) => !foundIds.has(id));

      throw new BadRequestException(
        `No existen las categorías con ID: ${missingIds.join(', ')}`,
      );
    }

    return categories;
  }

  /*
   * =========================================================
   * Resolve equipment
   * =========================================================
   */

  private async findEquipmentByIds(
    equipmentIds: number[],
  ): Promise<EquipmentEntity[]> {
    if (equipmentIds.length === 0) {
      return [];
    }

    const uniqueIds = [...new Set(equipmentIds)];

    const equipment = await this.equipmentRepository.find({
      where: {
        id: In(uniqueIds),
      },
    });

    if (equipment.length !== uniqueIds.length) {
      const foundIds = new Set(equipment.map((item) => item.id));

      const missingIds = uniqueIds.filter((id) => !foundIds.has(id));

      throw new BadRequestException(
        `No existen los equipamientos con ID: ${missingIds.join(', ')}`,
      );
    }

    return equipment;
  }

  /*
   * =========================================================
   * Create
   * =========================================================
   */

  async create(createEventDto: CreateEventDto): Promise<EventEntity> {
    const { category_ids, equipment_ids, ...eventData } = createEventDto;

    /*
     * Podemos resolver ambas relaciones
     * en paralelo.
     */
    const [categories, equipment] = await Promise.all([
      this.findCategoriesByIds(category_ids ?? []),

      this.findEquipmentByIds(equipment_ids ?? []),
    ]);

    const event = this.eventsRepository.create({
      ...eventData,

      event_date: new Date(createEventDto.event_date),

      categories,

      equipment,
    });

    const savedEvent = await this.eventsRepository.save(event);

    return await this.findOne(savedEvent.id);
  }

  /*
   * =========================================================
   * Find all - admin
   * =========================================================
   */

  async findAll(): Promise<EventEntity[]> {
    return await this.eventsRepository.find({
      relations: {
        front_page: true,

        categories: true,

        equipment: true,
      },

      order: {
        event_date: 'DESC',

        id: 'DESC',
      },
    });
  }

  /*
   * =========================================================
   * Public gallery
   * =========================================================
   *
   * Esta es la página:
   *
   * /events
   *
   * SIN categoryId:
   *
   * devuelve todos los eventos con portada.
   *
   * categoryId:
   *
   * devuelve solamente los eventos asociados
   * a esa categoría.
   *
   * is_selected NO interviene aquí.
   */

  async findPublicGallery(categoryId?: number): Promise<EventEntity[]> {
    const query = this.eventsRepository
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.front_page', 'frontPage')
      .leftJoinAndSelect('event.categories', 'categories')
      .where('frontPage.id IS NOT NULL');

    /*
     * Utilizamos un JOIN adicional
     * exclusivamente para filtrar.
     *
     * De esta forma event.categories
     * sigue devolviendo TODAS las
     * categorías del evento.
     */

    if (categoryId !== undefined) {
      query.innerJoin(
        'event.categories',
        'filterCategory',
        'filterCategory.id = :categoryId',
        {
          categoryId,
        },
      );
    }

    return await query
      .orderBy('event.event_date', 'DESC')
      .addOrderBy('event.id', 'DESC')
      .getMany();
  }

  /*
   * =========================================================
   * Find by month
   * =========================================================
   */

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

  /*
   * =========================================================
   * Nearest
   * =========================================================
   */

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
      .addOrderBy('event.id', 'ASC')
      .take(safeLimit)
      .getMany();

    const pastEvents = await this.eventsRepository
      .createQueryBuilder('event')
      .where('event.event_date < :today', {
        today: todayString,
      })
      .orderBy('event.event_date', 'DESC')
      .addOrderBy('event.id', 'DESC')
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

  /*
   * =========================================================
   * Selected Work - landing
   * =========================================================
   */

  async findSelectedWork(limit = 6): Promise<EventEntity[]> {
    const safeLimit = Math.min(Math.max(limit, 1), 12);

    return await this.eventsRepository
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.front_page', 'frontPage')
      .leftJoinAndSelect('event.categories', 'categories')
      .where('event.is_selected = :isSelected', {
        isSelected: true,
      })
      .andWhere('frontPage.id IS NOT NULL')
      .orderBy('event.event_date', 'DESC')
      .addOrderBy('event.id', 'DESC')
      .take(safeLimit)
      .getMany();
  }

  /*
   * =========================================================
   * Find one
   * =========================================================
   */

  async findOne(id: number): Promise<EventEntity> {
    const event = await this.eventsRepository.findOne({
      where: {
        id,
      },

      relations: {
        images: true,

        front_page: true,

        categories: true,

        equipment: true,
      },
    });

    if (!event) {
      throw new NotFoundException(`No se ha encontrado el evento con ID ${id}`);
    }

    return event;
  }

  /*
   * =========================================================
   * Update
   * =========================================================
   */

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

    if (updateEventDto.is_selected !== undefined) {
      event.is_selected = updateEventDto.is_selected;
    }

    /*
     * =========================================================
     * Categorías
     * =========================================================
     *
     * undefined:
     * no tocamos las categorías.
     *
     * []:
     * eliminamos todas.
     */

    if (updateEventDto.category_ids !== undefined) {
      event.categories = await this.findCategoriesByIds(
        updateEventDto.category_ids,
      );
    }

    /*
     * =========================================================
     * Equipamiento
     * =========================================================
     *
     * undefined:
     * no tocamos el equipamiento.
     *
     * []:
     * eliminamos todo el equipamiento.
     *
     * [1, 2, 3]&#58;      * reemplazamos las relaciones actuales
     * por esos equipamientos.
     */

    if (updateEventDto.equipment_ids !== undefined) {
      event.equipment = await this.findEquipmentByIds(
        updateEventDto.equipment_ids,
      );
    }

    await this.eventsRepository.save(event);

    return await this.findOne(id);
  }

  /*
   * =========================================================
   * Set front page
   * =========================================================
   */

  async setFrontPage(
    eventId: number,

    imageId: number,
  ): Promise<EventEntity> {
    const event = await this.findOne(eventId);

    const image = event.images.find((eventImage) => eventImage.id === imageId);

    if (!image) {
      throw new BadRequestException(
        `La imagen con ID ${imageId} no pertenece al evento con ID ${eventId}`,
      );
    }

    event.front_page = image;

    await this.eventsRepository.save(event);

    return await this.findOne(eventId);
  }

  /*
   * =========================================================
   * Remove front page
   * =========================================================
   */

  async removeFrontPage(eventId: number): Promise<EventEntity> {
    const event = await this.findOne(eventId);

    event.front_page = null;

    await this.eventsRepository.save(event);

    return await this.findOne(eventId);
  }

  /*
   * =========================================================
   * Remove
   * =========================================================
   */

  async remove(id: number): Promise<void> {
    const event = await this.findOne(id);

    await this.eventsRepository.remove(event);
  }
}
