import { Injectable } from '@nestjs/common';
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

    /*
     * Firmamos EXACTAMENTE
     * los parámetros que React
     * enviará a Cloudinary.
     *
     * NO incluimos:
     *
     * - file
     * - api_key
     * - signature
     * - transformation
     * - format
     *
     * React ya se encarga de
     * convertir la imagen a WebP
     * antes de subirla.
     */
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
}
