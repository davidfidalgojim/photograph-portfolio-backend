import {
  BadRequestException,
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
    this.cloudName = this.configService.getOrThrow<string>(
      'CLOUDINARY_CLOUD_NAME',
    );

    this.apiKey = this.configService.getOrThrow<string>('CLOUDINARY_API_KEY');

    this.apiSecret = this.configService.getOrThrow<string>(
      'CLOUDINARY_API_SECRET',
    );

    cloudinary.config({
      cloud_name: this.cloudName,
      api_key: this.apiKey,
      api_secret: this.apiSecret,
      secure: true,
    });
  }

  createEventUploadSignature(eventId: number) {
    const timestamp = Math.floor(Date.now() / 1000);

    const folder = `portfolio/events/${eventId}`;

    const paramsToSign = {
      timestamp,
      folder,
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      this.apiSecret,
    );

    return {
      cloudName: this.cloudName,
      apiKey: this.apiKey,
      timestamp,
      signature,
      folder,
    };
  }

  createCategoryUploadSignature(categoryId: number) {
    const timestamp = Math.floor(Date.now() / 1000);

    const folder = `portfolio/categories/${categoryId}`;

    const paramsToSign = {
      timestamp,
      folder,
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      this.apiSecret,
    );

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
    const expectedFolder = `portfolio/categories/${categoryId}`;

    if (!publicId.startsWith(`${expectedFolder}/`) || publicId.length > 500) {
      throw new BadRequestException(
        'La fotografía no pertenece a esta categoría.',
      );
    }

    let resource: Awaited<ReturnType<typeof cloudinary.api.resource>>;

    try {
      resource = await cloudinary.api.resource(publicId, {
        resource_type: 'image',
        type: 'upload',
      });
    } catch {
      throw new NotFoundException(
        'No se ha encontrado la fotografía en Cloudinary.',
      );
    }

    if (
      resource.resource_type !== 'image' ||
      resource.type !== 'upload' ||
      resource.folder !== expectedFolder
    ) {
      throw new BadRequestException(
        'La fotografía no es válida para esta categoría.',
      );
    }

    const allowedFormats = ['webp', 'jpg', 'jpeg', 'png', 'avif'];

    if (!allowedFormats.includes(String(resource.format).toLowerCase())) {
      throw new BadRequestException(
        'El formato de la fotografía no está permitido.',
      );
    }

    if (
      typeof resource.bytes !== 'number' ||
      resource.bytes > 15 * 1024 * 1024
    ) {
      throw new BadRequestException(
        'La fotografía supera el tamaño permitido.',
      );
    }

    if (
      typeof resource.secure_url !== 'string' ||
      !resource.secure_url.startsWith(
        `https://res.cloudinary.com/${this.cloudName}/`,
      )
    ) {
      throw new BadRequestException('La URL de la fotografía no es válida.');
    }

    return {
      publicId: resource.public_id,
      imageUrl: resource.secure_url,
    };
  }
}
