import { BadRequestException, Body, Controller, Get, Patch, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { PickType } from '@nestjs/mapped-types';
import { FileInterceptor } from '@nestjs/platform-express';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { imageSize } from 'image-size';
import { matchesImageType } from '../hero-photo/image-format';
import { MAX_IMAGE_UPLOAD_BYTES } from '../image-upload-limits';

import { IsEmail, IsString } from 'class-validator';

import { ContactSettingsService } from './contact-settings.service';

import { ContactSettingsEntity } from './contact-settings.entity';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';

/*
 * =========================================================
 * DTO
 * =========================================================
 */

class UpdateContactEmailDto {
  @IsString()
  @IsEmail()
  email: string;
}

import { EditorialSettingsDto } from './dto/editorial-settings.dto';

class AboutPortraitDto extends PickType(EditorialSettingsDto, [
  'aboutTitle', 'aboutName', 'biography', 'experience', 'specialties', 'coverage', 'services',
] as const) {}

@Controller('contact-settings')
export class ContactSettingsController {
  constructor(
    private readonly contactSettingsService: ContactSettingsService,
  ) {}


  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch('editorial')
  updateEditorial(@Body() dto: EditorialSettingsDto) {
    return this.contactSettingsService.updateEditorial(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch('editorial/about-portrait')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_IMAGE_UPLOAD_BYTES, files: 1 } }))
  async updateAboutPortrait(@Body() dto: AboutPortraitDto, @UploadedFile() file: Express.Multer.File) {
    if (!file || !matchesImageType(file.buffer, file.mimetype)) {
      throw new BadRequestException('Selecciona una imagen JPG, PNG, WebP o AVIF.');
    }
    try {
      const { width, height } = imageSize(file.buffer);
      if (!width || !height) throw new Error();
    } catch {
      throw new BadRequestException('No se pudo leer la imagen de Sobre mí.');
    }

    const extension = file.mimetype === 'image/jpeg' ? 'jpg' : file.mimetype.slice(6);
    const name = `${randomUUID()}.${extension}`;
    const directory = join(process.cwd(), 'public', 'assets', 'about');
    const destination = join(directory, name);
    await mkdir(directory, { recursive: true });
    await writeFile(destination, file.buffer, { flag: 'wx' });
    try {
      return await this.contactSettingsService.updateEditorial({ ...dto, portrait: `/assets/about/${name}` });
    } catch (error) {
      await unlink(destination).catch(() => undefined);
      throw error;
    }
  }

  @Get('public')
  async findPublic() {
    return await this.contactSettingsService.findPublic();
  }


  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get()
  async findSettings(): Promise<ContactSettingsEntity> {
    return await this.contactSettingsService.findSettings();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch('email')
  async updateEmail(
    @Body()
    dto: UpdateContactEmailDto,
  ): Promise<ContactSettingsEntity> {
    return await this.contactSettingsService.updateEmail(dto.email);
  }
}
