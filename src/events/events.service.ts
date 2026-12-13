import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { In, Repository } from 'typeorm';

import { EventEntity } from './events.entity';

import { EventImageEntity } from '../event-images/event_images.entity';
import { Category } from '../categories/categories.entity';

import { EquipmentEntity } from '../equipment/equipment.entity';

import { CreateEventDto } from './dto/create-event.dto';

import { UpdateEventDto } from './dto/update-event.dto';

import { ReportsQueryDto } from './dto/reports-query.dto';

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
      published_at: eventData.published_at ? new Date(eventData.published_at) : eventData.is_published === false ? null : new Date(),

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

  async reports(params: ReportsQueryDto) {
    const query = this.eventsRepository.createQueryBuilder('event')
      .leftJoinAndSelect('event.front_page','cover')
      .leftJoinAndSelect('event.categories','categories')
      .where('event.is_published = true');
    if (params.category) query.innerJoin('event.categories','filterCategory','filterCategory.id = :category',{category:params.category});
    if (params.q?.trim()) {
      query.andWhere(`(event.title_esp LIKE :term OR event.description_esp LIKE :term OR event.location LIKE :term
        OR EXISTS (SELECT 1 FROM event_categories ec JOIN categories c ON c.id=ec.category_id WHERE ec.event_id=event.id AND c.name_esp LIKE :term)
        OR EXISTS (SELECT 1 FROM event_images img WHERE img.event_id=event.id AND img.alt_esp LIKE :term))`,
        {term:'%'+params.q.trim()+'%'});
    }
    const direction = params.order === 'asc' ? 'ASC' : 'DESC';
    const [items,total] = await query.orderBy('event.published_at',direction).addOrderBy('event.id',direction)
      .skip((params.page-1)*12).take(12).getManyAndCount();
    return {items,total};
  }

  async sitemap() {
    const base=new URL(process.env.FRONTEND_URL || 'http://localhost:5173').origin;
    const reports=await this.eventsRepository.find({where:{is_published:true},select:{id:true,title_esp:true,slug:true}});
    const paths=['/','/reportajes','/sobre-mi','/contacto'];
    for(const event of reports) {
      const slug=event.slug || event.title_esp.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'reportaje';
      paths.push('/reportajes/'+event.id+'/'+encodeURIComponent(slug));
    }
    return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+base+path+'</loc></url>').join('')+'</urlset>';
  }

  async countPhotos() {
    return {total: await this.eventsRepository.manager.count(EventImageEntity)};
  }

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
      .where('frontPage.id IS NOT NULL').andWhere('event.is_published = true');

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
      .where('event.is_published = true').andWhere('event.event_date >= :startDate', {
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
      .where('event.is_published = true').andWhere('event.event_date >= :today', {
        today: todayString,
      })
      .orderBy('event.event_date', 'ASC')
      .addOrderBy('event.id', 'ASC')
      .take(safeLimit)
      .getMany();

    const pastEvents = await this.eventsRepository
      .createQueryBuilder('event')
      .where('event.is_published = true').andWhere('event.event_date < :today', {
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
      .where('event.is_published = true').andWhere('event.is_selected = :isSelected', {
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

  async findOne(id: number, publicOnly = false): Promise<EventEntity> {
    const event = await this.eventsRepository.findOne({
      where: { id, ...(publicOnly ? {is_published: true} : {}) },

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

    event.images?.sort((a,b)=>a.sort_order-b.sort_order || a.id-b.id);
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

    if (updateEventDto.slug !== undefined) event.slug = updateEventDto.slug;
    if (updateEventDto.introduction !== undefined) event.introduction = updateEventDto.introduction;
    if (updateEventDto.is_published !== undefined) {
      if (updateEventDto.is_published && !event.is_published) event.published_at = new Date();
      event.is_published = updateEventDto.is_published;
    }
    if (updateEventDto.published_at !== undefined) event.published_at = new Date(updateEventDto.published_at);
    if (updateEventDto.featured_order !== undefined) event.featured_order = updateEventDto.featured_order;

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
