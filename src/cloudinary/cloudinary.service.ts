import { MAX_IMAGE_UPLOAD_BYTES } from '../image-upload-limits';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { imageSize } from 'image-size';
import {
  BadRequestException,
  ServiceUnavailableException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService {
  private readonly cloudName: string;
  private readonly apiKey: string;
  private readonly apiSecret: string;

  constructor(private readonly configService: ConfigService) {
    this.cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME') || '';

    this.apiKey = this.configService.get<string>('CLOUDINARY_API_KEY') || '';

    this.apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET') || '';

    cloudinary.config({
      cloud_name: this.cloudName,
      api_key: this.apiKey,
      api_secret: this.apiSecret,
      secure: true,
    });
  }

  get localUploads() {
    return !this.cloudName && this.configService.get('NODE_ENV') !== 'production';
  }

  createEventUploadSignature(eventId: number) {
    return this.signature(`portfolio/events/${eventId}`);
  }

  createCategoryUploadSignature(categoryId: number) {
    return this.signature(`portfolio/categories/${categoryId}`);
  }

  private signature(folder: string) {
    const timestamp = Math.floor(Date.now() / 1000);
    if (this.localUploads) return { local: true, folder };
    if (!this.apiKey || !this.apiSecret || !this.cloudName)
      throw new ServiceUnavailableException('Configura Cloudinary para subir fotografías.');

    const paramsToSign = {
      timestamp,
      folder,
    };

    const signature = cloudinary.utils.api_sign_request(paramsToSign, this.apiSecret);

    return {
      cloudName: this.cloudName,
      apiKey: this.apiKey,
      timestamp,
      signature,
      folder,
    };
  }

  async getCategoryCover(
    categoryId: number,
    publicId: string,
  ): Promise<{
    publicId: string;
    imageUrl: string;
  }> {
    const resource = await this.verifyImage(`portfolio/categories/${categoryId}`, publicId);
    return { publicId: resource.public_id, imageUrl: resource.secure_url };
  }

  async verifyImage(expectedFolder: string, publicId: string) {
    const target = expectedFolder.startsWith('portfolio/events/')
      ? 'este reportaje'
      : 'esta categoría';

    if (!publicId.startsWith(`${expectedFolder}/`) || publicId.length > 500) {
      throw new BadRequestException(`La fotografía no pertenece a ${target}.`);
    }

    if (
      /^portfolio\/(?:events|categories)\/\d+\/local-[0-9a-f-]{36}\.(?:jpg|png|webp|avif)$/.test(
        publicId,
      )
    ) {
      const file = await readFile(join(process.cwd(), 'public', 'assets', publicId)).catch(() => {
        throw new NotFoundException();
      });
      const { width, height, type } = imageSize(file);
      const base =
        this.configService.get<string>('PUBLIC_ASSET_ORIGIN') ||
        'http://localhost:' + (this.configService.get('PORT') || '3002');
      return {
        asset_id: publicId,
        public_id: publicId,
        secure_url: base + '/assets/' + publicId,
        width,
        height,
        format: type,
        bytes: file.length,
      };
    }

    let resource: Awaited<ReturnType<typeof cloudinary.api.resource>>;

    try {
      resource = await cloudinary.api.resource(publicId, {
        resource_type: 'image',
        type: 'upload',
      });
    } catch {
      throw new NotFoundException('No se ha encontrado la fotografía en Cloudinary.');
    }

    if (resource.resource_type !== 'image' || resource.type !== 'upload') {
      throw new BadRequestException('El archivo no es una fotografía subida a Cloudinary.');
    }

    const assetFolder = resource.asset_folder ?? resource.folder;
    if (assetFolder !== expectedFolder) {
      throw new BadRequestException(`La fotografía no pertenece a ${target}.`);
    }

    const allowedFormats = ['webp', 'jpg', 'jpeg', 'png', 'avif'];

    if (!allowedFormats.includes(String(resource.format).toLowerCase())) {
      throw new BadRequestException('El formato de la fotografía no está permitido.');
    }

    if (typeof resource.bytes !== 'number' || resource.bytes > MAX_IMAGE_UPLOAD_BYTES) {
      throw new BadRequestException('La fotografía supera el tamaño permitido.');
    }

    if (
      typeof resource.secure_url !== 'string' ||
      !resource.secure_url.startsWith(`https://res.cloudinary.com/${this.cloudName}/`)
    ) {
      throw new BadRequestException('La URL de la fotografía no es válida.');
    }

    return resource;
  }
}
