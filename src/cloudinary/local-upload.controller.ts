import { MAX_IMAGE_UPLOAD_BYTES } from '../image-upload-limits';
import {
  BadRequestException,
  Controller,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { imageSize } from 'image-size';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { matchesImageType } from '../hero-photo/image-format';
import { CloudinaryService } from './cloudinary.service';

@Controller('uploads')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class LocalUploadController {
  constructor(private readonly images: CloudinaryService) {}

  @Post(':collection/:id')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_IMAGE_UPLOAD_BYTES, files: 1 } }),
  )
  async upload(
    @Param('collection') collection: string,
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!this.images.localUploads || !['categories', 'events'].includes(collection))
      throw new NotFoundException();
    if (!file || !matchesImageType(file.buffer, file.mimetype))
      throw new BadRequestException('Formato de imagen incorrecto.');
    try {
      const { width, height } = imageSize(file.buffer);
      if (!width || !height) throw new Error();
    } catch {
      throw new BadRequestException('No se pudo leer la fotografía.');
    }
    const ext = file.mimetype === 'image/jpeg' ? 'jpg' : file.mimetype.slice(6);
    const folder = `portfolio/${collection}/${id}`;
    const publicId = `${folder}/local-${randomUUID()}.${ext}`;
    const base = join(process.cwd(), 'public', 'assets');
    await mkdir(join(base, folder), { recursive: true });
    await writeFile(join(base, publicId), file.buffer, { flag: 'wx' });
    return this.images.verifyImage(folder, publicId);
  }
}
