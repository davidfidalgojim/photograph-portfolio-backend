import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';

import { diskStorage } from 'multer';

import { mkdirSync } from 'node:fs';

import { join } from 'node:path';

import { randomUUID } from 'node:crypto';

import { HeroPhotoService } from './hero-photo.service';

const HERO_UPLOAD_DIR = join(process.cwd(), 'public', 'assets', 'hero');

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
];

function getExtensionFromMimeType(mimeType: string): string {
  switch (mimeType) {
    case 'image/jpeg':
      return '.jpg';

    case 'image/png':
      return '.png';

    case 'image/webp':
      return '.webp';

    case 'image/avif':
      return '.avif';

    default:
      return '';
  }
}

const heroImageUploadOptions = {
  storage: diskStorage({
    destination: (_req, _file, callback) => {
      /*
       * Crea:
       *
       * public/assets/hero
       *
       * si todavía no existe.
       */
      mkdirSync(HERO_UPLOAD_DIR, {
        recursive: true,
      });

      callback(null, HERO_UPLOAD_DIR);
    },

    filename: (_req, file, callback) => {
      const extension = getExtensionFromMimeType(file.mimetype);

      const filename = `${randomUUID()}${extension}`;

      callback(null, filename);
    },
  }),

  limits: {
    /*
     * Máximo 15 MB.
     *
     * Puedes bajarlo después si quieres.
     */
    fileSize: 15 * 1024 * 1024,
  },

  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return callback(
        new BadRequestException(
          'Only JPG, PNG, WEBP and AVIF images are allowed',
        ),
        false,
      );
    }

    callback(null, true);
  },
};

@Controller('hero-photos')
export class HeroPhotoController {
  constructor(private readonly heroPhotoService: HeroPhotoService) {}

  /**
   * LANDING
   *
   * Devuelve solo las fotos activadas.
   */
  @Get('public')
  findEnabled() {
    return this.heroPhotoService.findEnabled();
  }

  /**
   * ADMIN
   *
   * Devuelve todas las fotos.
   */
  @Get()
  findAll() {
    return this.heroPhotoService.findAll();
  }

  /**
   * IMPORTANTE:
   *
   * reorder va antes que :id
   */
  @Patch('reorder')
  reorder(
    @Body()
    body: {
      orderedIds: string[];
    },
  ) {
    return this.heroPhotoService.reorder(body.orderedIds);
  }

  /**
   * Obtener una.
   */
  @Get(':id')
  findOne(
    @Param('id')
    id: string,
  ) {
    return this.heroPhotoService.findOne(id);
  }

  /**
   * Subir una nueva fotografía.
   *
   * multipart/form-data
   *
   * image    -> archivo
   * alt      -> opcional
   * enabled  -> opcional
   * sortOrder -> opcional
   */
  @Post()
  @UseInterceptors(FileInterceptor('image', heroImageUploadOptions))
  create(
    @UploadedFile()
    file: Express.Multer.File,

    @Body()
    body: Record<string, string | undefined>,
  ) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    return this.heroPhotoService.create(file, {
      alt: body.alt ?? null,

      sortOrder:
        body.sortOrder !== undefined
          ? this.parseInteger(body.sortOrder, 'sortOrder')
          : undefined,

      enabled:
        body.enabled !== undefined
          ? this.parseBoolean(body.enabled, 'enabled')
          : undefined,
    });
  }

  /**
   * Actualizar metadata.
   *
   * JSON:
   *
   * {
   *   "alt": "...",
   *   "enabled": true
   * }
   */
  @Patch(':id')
  update(
    @Param('id')
    id: string,

    @Body()
    body: {
      alt?: string | null;
      enabled?: boolean;
      sortOrder?: number;
    },
  ) {
    return this.heroPhotoService.update(id, body);
  }

  /**
   * Sustituir físicamente la imagen
   * manteniendo el mismo registro.
   */
  @Patch(':id/image')
  @UseInterceptors(FileInterceptor('image', heroImageUploadOptions))
  replaceImage(
    @Param('id')
    id: string,

    @UploadedFile()
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    return this.heroPhotoService.replaceImage(id, file);
  }

  /**
   * Borra registro + archivo físico.
   */
  @Delete(':id')
  async remove(
    @Param('id')
    id: string,
  ) {
    await this.heroPhotoService.remove(id);

    return {
      success: true,
    };
  }

  private parseBoolean(value: string, field: string): boolean {
    if (value === 'true') {
      return true;
    }

    if (value === 'false') {
      return false;
    }

    throw new BadRequestException(`${field} must be true or false`);
  }

  private parseInteger(value: string, field: string): number {
    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < 0) {
      throw new BadRequestException(`${field} must be a positive integer`);
    }

    return parsed;
  }
}
