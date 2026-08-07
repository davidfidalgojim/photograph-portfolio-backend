import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class DomJudgeCredentialsCryptoService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly ivLength = 12;

  constructor(private readonly configService: ConfigService) {}

  encrypt(value: string): string {
    const secret = this.getSecretKey();

    const iv = crypto.randomBytes(this.ivLength);

    const cipher = crypto.createCipheriv(this.algorithm, secret, iv);

    const encrypted = Buffer.concat([
      cipher.update(value, 'utf8'),
      cipher.final(),
    ]);

    const authTag = cipher.getAuthTag();

    return [
      iv.toString('base64'),
      authTag.toString('base64'),
      encrypted.toString('base64'),
    ].join(':');
  }

  decrypt(encryptedValue: string): string {
    const secret = this.getSecretKey();

    const parts = encryptedValue.split(':');

    if (parts.length !== 3) {
      throw new InternalServerErrorException(
        'INVALID_ENCRYPTED_DOMJUDGE_CREDENTIAL_FORMAT',
      );
    }

    const [ivBase64, authTagBase64, encryptedBase64] = parts;

    const iv = Buffer.from(ivBase64, 'base64');
    const authTag = Buffer.from(authTagBase64, 'base64');
    const encrypted = Buffer.from(encryptedBase64, 'base64');

    const decipher = crypto.createDecipheriv(this.algorithm, secret, iv);

    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);

    return decrypted.toString('utf8');
  }

  private getSecretKey(): Buffer {
    const secret = this.configService.get<string>(
      'DOMJUDGE_CREDENTIALS_SECRET',
    );

    if (!secret) {
      throw new InternalServerErrorException(
        'DOMJUDGE_CREDENTIALS_SECRET_NOT_CONFIGURED',
      );
    }

    const key = Buffer.from(secret, 'utf8');

    if (key.length !== 32) {
      throw new InternalServerErrorException(
        'DOMJUDGE_CREDENTIALS_SECRET_MUST_BE_32_BYTES',
      );
    }

    return key;
  }
}
