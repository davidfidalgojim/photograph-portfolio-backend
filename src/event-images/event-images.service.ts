import { EditImageDto } from './dto/edit-image.dto';
import { Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { QueryFailedError, Repository } from 'typeorm';

import { CloudinaryService } from '../cloudinary/cloudinary.service';

import { CreateEventImageDto } from './dto/create-event-image.dto';
import { EventEntity } from '../events/events.entity';
import { EventImageEntity } from './event_images.entity';

@Injectable()
export class EventImagesService {
  constructor(
    @InjectRepository(EventEntity)
    private readonly eventsRepository: Repository<EventEntity>,

    @InjectRepository(EventImageEntity)
    private readonly imagesRepository: Repository<EventImageEntity>,

    private readonly cloudinaryService: CloudinaryService,
  ) {}

  private async findEventOrFail(eventId: number): Promise<EventEntity> {
    const event = await this.eventsRepository.findOne({
      where: {
        id: eventId,
      },
    });

    if (!event) {
      throw new NotFoundException(`Evento ${eventId} no encontrado`);
    }

    return event;
  }

  async createUploadSignature(eventId: number) {
    await this.findEventOrFail(eventId);

    return this.cloudinaryService.createEventUploadSignature(eventId);
  }

  async create(eventId: number, dto: CreateEventImageDto): Promise<EventImageEntity> {
    const event = await this.findEventOrFail(eventId);
    const association = { public_id: dto.public_id, event: { id: event.id } };
    const existing = await this.imagesRepository.findOneBy(association);
    if (existing) return existing;

    const resource = await this.cloudinaryService.verifyImage(
      `portfolio/events/${eventId}`,
      dto.public_id,
    );
    const image = this.imagesRepository.create({
      asset_id: resource.asset_id,

      public_id: resource.public_id,

      secure_url: resource.secure_url,

      width: resource.width,

      height: resource.height,

      format: resource.format,

      bytes: resource.bytes ?? null,

      sort_order: dto.sort_order ?? 0,

      event,
    });

    try {
      return await this.imagesRepository.save(image);
    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError?.code === 'ER_DUP_ENTRY') {
        const saved = await this.imagesRepository.findOneBy(association);
        if (saved) return saved;
      }
      throw error;
    }
  }

  async featured() {
    return this.imagesRepository
      .createQueryBuilder('image')
      .innerJoinAndSelect('image.event', 'event', 'event.is_published = true')
      .select([
        'image.id',
        'image.secure_url',
        'image.alt_esp',
        'image.featured_order',
        'event.id',
        'event.title_esp',
      ])
      .where('image.featured_order IS NOT NULL')
      .orderBy('image.featured_order', 'ASC')
      .addOrderBy('image.id', 'ASC')
      .limit(6)
      .getMany();
  }

  async gallery(page: number, category?: number) {
    const query = this.imagesRepository
      .createQueryBuilder('image')
      .innerJoin('image.event', 'event', 'event.is_published = true')
      .addSelect('event.event_date');
    if (category)
      query.innerJoin('event.categories', 'category', 'category.id = :category', { category });
    const [items, total] = await query
      .orderBy('event.event_date', 'DESC')
      .addOrderBy('image.sort_order', 'ASC')
      .addOrderBy('image.id', 'ASC')
      .skip((page - 1) * 24)
      .take(24)
      .getManyAndCount();
    return { items, total, page };
  }

  async edit(eventId: number, id: number, dto: EditImageDto) {
    const image = await this.imagesRepository.findOneBy({ id, event: { id: eventId } });
    if (!image) throw new NotFoundException();
    return this.imagesRepository.save(this.imagesRepository.merge(image, dto));
  }

  async detach(eventId: number, id: number) {
    const result = await this.imagesRepository.delete({ id, event: { id: eventId } });
    if (!result.affected) throw new NotFoundException();
  }

  async findByEvent(eventId: number, publicOnly = true): Promise<EventImageEntity[]> {
    await this.findEventOrFail(eventId);

    return this.imagesRepository.find({
      where: {
        event: {
          id: eventId,
          ...(publicOnly ? { is_published: true } : {}),
        },
      },

      order: {
        sort_order: 'ASC',

        id: 'ASC',
      },
    });
  }
}
