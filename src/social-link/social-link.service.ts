import { Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { SocialLinkEntity } from './social-link.entity';

export interface CreateSocialLinkData {
  name: string;

  lucide_icon: string;

  url: string;

  is_active?: boolean;

  sort_order?: number;
}

export interface UpdateSocialLinkData {
  name?: string;

  lucide_icon?: string;

  url?: string;

  is_active?: boolean;

  sort_order?: number;
}

@Injectable()
export class SocialLinksService {
  constructor(
    @InjectRepository(SocialLinkEntity)
    private readonly socialLinksRepository: Repository<SocialLinkEntity>,
  ) {}

  /*
   * =========================================================
   * Public
   * =========================================================
   *
   * Solo redes activas.
   */

  async findPublic(): Promise<SocialLinkEntity[]> {
    return await this.socialLinksRepository.find({
      where: {
        is_active: true,
      },

      order: {
        sort_order: 'ASC',

        id: 'ASC',
      },
    });
  }

  /*
   * =========================================================
   * Find all - admin
   * =========================================================
   *
   * Incluye activas e inactivas.
   */

  async findAll(): Promise<SocialLinkEntity[]> {
    return await this.socialLinksRepository.find({
      order: {
        sort_order: 'ASC',

        id: 'ASC',
      },
    });
  }

  /*
   * =========================================================
   * Find one
   * =========================================================
   */

  async findOne(id: number): Promise<SocialLinkEntity> {
    const socialLink = await this.socialLinksRepository.findOne({
      where: {
        id,
      },
    });

    if (!socialLink) {
      throw new NotFoundException(
        `No se ha encontrado la red social con ID ${id}`,
      );
    }

    return socialLink;
  }

  /*
   * =========================================================
   * Create
   * =========================================================
   */

  async create(data: CreateSocialLinkData): Promise<SocialLinkEntity> {
    const socialLink = this.socialLinksRepository.create({
      name: data.name.trim(),

      lucide_icon: data.lucide_icon.trim(),

      url: data.url.trim(),

      is_active: data.is_active ?? true,

      sort_order: data.sort_order ?? 0,
    });

    return await this.socialLinksRepository.save(socialLink);
  }

  /*
   * =========================================================
   * Update
   * =========================================================
   */

  async update(
    id: number,

    data: UpdateSocialLinkData,
  ): Promise<SocialLinkEntity> {
    const socialLink = await this.findOne(id);

    if (data.name !== undefined) {
      socialLink.name = data.name.trim();
    }

    if (data.lucide_icon !== undefined) {
      socialLink.lucide_icon = data.lucide_icon.trim();
    }

    if (data.url !== undefined) {
      socialLink.url = data.url.trim();
    }

    if (data.is_active !== undefined) {
      socialLink.is_active = data.is_active;
    }

    if (data.sort_order !== undefined) {
      socialLink.sort_order = data.sort_order;
    }

    return await this.socialLinksRepository.save(socialLink);
  }

  /*
   * =========================================================
   * Remove
   * =========================================================
   */

  async remove(id: number): Promise<void> {
    const socialLink = await this.findOne(id);

    await this.socialLinksRepository.remove(socialLink);
  }
}
