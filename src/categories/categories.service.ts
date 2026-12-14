import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Category } from './categories.entity';

import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,

    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const category = this.categoriesRepository.create(createCategoryDto);

    return this.categoriesRepository.save(category);
  }

  async findAll(): Promise<Category[]> {
    return this.categoriesRepository.find({
      order: {
        display_order: 'ASC',
        id: 'ASC',
      },
    });
  }

  async reorder(ids: number[]): Promise<void> {
    await this.categoriesRepository.manager.transaction(async (manager) => {
      const categories = manager.getRepository(Category);
      const current = await categories
        .createQueryBuilder('category')
        .select(['category.id'])
        .orderBy('category.id')
        .setLock('pessimistic_write')
        .getMany();
      const existing = new Set(current.map((category) => category.id));
      if (ids.length !== existing.size || ids.some((id) => !existing.has(id))) {
        throw new ConflictException(
          'Las categorías han cambiado. Recarga la página para volver a ordenarlas.',
        );
      }
      for (const [display_order, id] of ids.entries()) {
        await categories.update(id, { display_order });
      }
    });
  }

  async findLanding(): Promise<Category[]> {
    return this.categoriesRepository.find({
      where: {
        isOnLanding: true,
      },
      order: {
        display_order: 'ASC',
        id: 'ASC',
      },
    });
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categoriesRepository.findOne({
      where: {
        id,
      },
    });

    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }

    return category;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);

    this.categoriesRepository.merge(category, updateCategoryDto);

    return this.categoriesRepository.save(category);
  }

  async createCoverUploadSignature(id: number) {
    await this.findOne(id);

    return this.cloudinaryService.createCategoryUploadSignature(id);
  }

  async updateCover(id: number, publicId: string): Promise<Category> {
    const category = await this.findOne(id);

    const cover = await this.cloudinaryService.getCategoryCover(id, publicId);

    category.coverImageUrl = cover.imageUrl;
    category.coverPublicId = cover.publicId;

    return this.categoriesRepository.save(category);
  }

  async remove(id: number): Promise<void> {
    const category = await this.findOne(id);

    await this.categoriesRepository.remove(category);
  }
}
