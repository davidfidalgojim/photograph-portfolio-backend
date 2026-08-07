import { Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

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
    /*
     * Impedimos generar firmas
     * para eventos inexistentes.
     */
    await this.findEventOrFail(eventId);

    return this.cloudinaryService.createEventUploadSignature(eventId);
  }

  async create(
    eventId: number,
    dto: CreateEventImageDto,
  ): Promise<EventImageEntity> {
    const event = await this.findEventOrFail(eventId);

    const image = this.imagesRepository.create({
      asset_id: dto.asset_id,

      public_id: dto.public_id,

      secure_url: dto.secure_url,

      width: dto.width,

      height: dto.height,

      format: dto.format,

      bytes: dto.bytes ?? null,

      sort_order: dto.sort_order ?? 0,

      event,
    });

    return this.imagesRepository.save(image);
  }

  async findByEvent(eventId: number): Promise<EventImageEntity[]> {
    await this.findEventOrFail(eventId);

    return this.imagesRepository.find({
      where: {
        event: {
          id: eventId,
        },
      },

      order: {
        sort_order: 'ASC',

        id: 'ASC',
      },
    });
  }
}
