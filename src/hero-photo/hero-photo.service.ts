import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { In, Repository } from 'typeorm';

import { basename, join } from 'node:path';

import { unlink } from 'node:fs/promises';

import { HeroPhoto } from './hero-photo.entity';

export interface CreateHeroPhotoDto {
  alt?: string | null;
  sortOrder?: number;
  enabled?: boolean;
}

export interface UpdateHeroPhotoDto {
  alt?: string | null;
  sortOrder?: number;
  enabled?: boolean;
}

const HERO_UPLOAD_DIR = join(process.cwd(), 'public', 'assets', 'hero');

const HERO_PUBLIC_PATH = '/assets/hero';

@Injectable()
export class HeroPhotoService {
  private readonly logger = new Logger(HeroPhotoService.name);

  constructor(
    @InjectRepository(HeroPhoto)
    private readonly heroPhotoRepository: Repository<HeroPhoto>,
  ) {}

  async create(file: Express.Multer.File, dto: CreateHeroPhotoDto): Promise<HeroPhoto> {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    const imageUrl = `${HERO_PUBLIC_PATH}/${file.filename}`;

    const sortOrder = dto.sortOrder ?? (await this.getNextSortOrder());

    const heroPhoto = this.heroPhotoRepository.create({
      imageUrl,
      alt: dto.alt ?? null,
      sortOrder,
      enabled: dto.enabled ?? true,
    });

    try {
      return await this.heroPhotoRepository.save(heroPhoto);
    } catch (error) {
      await this.deletePhysicalFile(imageUrl);

      throw error;
    }
  }

  async findAll(): Promise<HeroPhoto[]> {
    return this.heroPhotoRepository.find({
      order: {
        sortOrder: 'ASC',
        createdAt: 'ASC',
      },
    });
  }

  async findEnabled(): Promise<HeroPhoto[]> {
    return this.heroPhotoRepository.find({
      where: {
        enabled: true,
      },

      order: {
        sortOrder: 'ASC',
        createdAt: 'ASC',
      },
    });
  }

  async findOne(id: string): Promise<HeroPhoto> {
    const heroPhoto = await this.heroPhotoRepository.findOneBy({
      id,
    });

    if (!heroPhoto) {
      throw new NotFoundException(`Hero photo ${id} not found`);
    }

    return heroPhoto;
  }

  async update(id: string, dto: UpdateHeroPhotoDto): Promise<HeroPhoto> {
    const heroPhoto = await this.findOne(id);

    if (dto.alt !== undefined) {
      heroPhoto.alt = dto.alt;
    }

    if (dto.sortOrder !== undefined) {
      heroPhoto.sortOrder = dto.sortOrder;
    }

    if (dto.enabled !== undefined) {
      heroPhoto.enabled = dto.enabled;
    }

    return this.heroPhotoRepository.save(heroPhoto);
  }

  async replaceImage(id: string, file: Express.Multer.File): Promise<HeroPhoto> {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    const heroPhoto = await this.findOne(id);

    const oldImageUrl = heroPhoto.imageUrl;

    const newImageUrl = `${HERO_PUBLIC_PATH}/${file.filename}`;

    heroPhoto.imageUrl = newImageUrl;

    try {
      const saved = await this.heroPhotoRepository.save(heroPhoto);

      await this.deletePhysicalFile(oldImageUrl);

      return saved;
    } catch (error) {
      await this.deletePhysicalFile(newImageUrl);

      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const heroPhoto = await this.findOne(id);

    const imageUrl = heroPhoto.imageUrl;

    await this.heroPhotoRepository.remove(heroPhoto);

    await this.deletePhysicalFile(imageUrl);

    await this.normalizeSortOrder();
  }

  async reorder(orderedIds: string[]): Promise<HeroPhoto[]> {
    if (!orderedIds?.length) {
      throw new BadRequestException('At least one photo is required');
    }

    const uniqueIds = new Set(orderedIds);

    if (uniqueIds.size !== orderedIds.length) {
      throw new BadRequestException('Duplicated photo IDs are not allowed');
    }

    const allPhotos = await this.heroPhotoRepository.find({
      select: {
        id: true,
      },
    });

    if (allPhotos.length !== orderedIds.length) {
      throw new BadRequestException('The complete photo list must be provided');
    }

    const existingPhotos = await this.heroPhotoRepository.findBy({
      id: In(orderedIds),
    });

    if (existingPhotos.length !== orderedIds.length) {
      throw new BadRequestException('One or more hero photos do not exist');
    }

    await this.heroPhotoRepository.manager.transaction(async (manager) => {
      for (let index = 0; index < orderedIds.length; index++) {
        await manager.update(HeroPhoto, orderedIds[index], {
          sortOrder: index + 1,
        });
      }
    });

    return this.findAll();
  }

  private async getNextSortOrder(): Promise<number> {
    const result = await this.heroPhotoRepository
      .createQueryBuilder('heroPhoto')
      .select('COALESCE(MAX(heroPhoto.sortOrder), 0)', 'max')
      .getRawOne<{
        max: string | number;
      }>();

    return Number(result?.max ?? 0) + 1;
  }

  private async normalizeSortOrder(): Promise<void> {
    const photos = await this.findAll();

    await this.heroPhotoRepository.manager.transaction(async (manager) => {
      for (let index = 0; index < photos.length; index++) {
        if (photos[index].sortOrder === index + 1) {
          continue;
        }

        await manager.update(HeroPhoto, photos[index].id, {
          sortOrder: index + 1,
        });
      }
    });
  }

  private async deletePhysicalFile(imageUrl: string): Promise<void> {
    if (!imageUrl.startsWith(`${HERO_PUBLIC_PATH}/`)) {
      return;
    }

    const filename = basename(imageUrl);

    const filePath = join(HERO_UPLOAD_DIR, filename);

    try {
      await unlink(filePath);
    } catch (error) {
      const nodeError = error as NodeJS.ErrnoException;

      if (nodeError.code === 'ENOENT') {
        return;
      }

      this.logger.warn(`Could not delete hero image: ${filePath}`);
    }
  }
}
