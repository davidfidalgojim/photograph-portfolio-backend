import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { saveLocalMail } from '../mail/local-mail';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';
import { ContactSettingsService } from '../contact-settings/contact-settings.service';

import { CreateContactDto } from './dto/create-contact.dto';

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);
  private readonly transporter: Transporter;
  private readonly localMailbox: boolean;

  constructor(
    private readonly configService: ConfigService,
    private readonly contactSettingsService: ContactSettingsService,
  ) {
    const host = this.configService.get<string>('SMTP_HOST');
    const port = Number(this.configService.get<string>('SMTP_PORT') ?? '465');
    const secure = this.configService.get<string>('SMTP_SECURE') === 'true';

    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASSWORD');

    this.localMailbox =
      this.configService.get('NODE_ENV') !== 'production' &&
      (!host || this.configService.get('MAIL_MODE') === 'local');
    if (this.localMailbox) {
      this.transporter = nodemailer.createTransport({ streamTransport: true, buffer: true });
      return;
    }
    if (!host || !user || !pass) {
      throw new Error('Faltan variables de entorno para configurar SMTP');
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
    });
  }

  async sendContactEmail(dto: CreateContactDto): Promise<void> {
    const { email } = await this.contactSettingsService.findSettings();
    const from =
      this.configService.get<string>('SMTP_FROM') ||
      (this.localMailbox ? 'web@localhost.test' : '');
    const to =
      email.trim() ||
      this.configService.get<string>('CONTACT_EMAIL')?.trim() ||
      (this.localMailbox ? 'contacto@localhost.test' : '');

    if (!from || !to) {
      throw new InternalServerErrorException('Configuración de correo incompleta');
    }

    try {
      const result = await this.transporter.sendMail({
        from: `"Web Javier Fidalgo" <${from}>`,

        to,

        replyTo: {
          name: dto.name,
          address: dto.email,
        },

        subject: `Nueva consulta web: ${dto.subject}`,

        text: `
Nueva consulta desde javierfidalgophoto.es

Nombre: ${dto.name}
Email: ${dto.email}
Asunto: ${dto.subject}

Mensaje:
${dto.message}
        `.trim(),

        html: `
          <div style="
            font-family: Arial, sans-serif;
            max-width: 650px;
            margin: 0 auto;
            color: #222;
          ">
            <h2>Nueva consulta desde la web</h2>

            <p>
              Has recibido un nuevo mensaje desde
              <strong>javierfidalgophoto.es</strong>.
            </p>

            <hr />

            <p>
              <strong>Nombre:</strong><br />
              ${this.escapeHtml(dto.name)}
            </p>

            <p>
              <strong>Email:</strong><br />
              ${this.escapeHtml(dto.email)}
            </p>

            <p>
              <strong>Asunto:</strong><br />
              ${this.escapeHtml(dto.subject)}
            </p>

            <p>
              <strong>Mensaje:</strong>
            </p>

            <div style="
              background: #f5f5f5;
              padding: 16px;
              border-radius: 8px;
              white-space: pre-wrap;
            ">${this.escapeHtml(dto.message)}</div>

            <hr />

            <p style="font-size: 13px; color: #666;">
              Puedes responder directamente a este correo.
              La respuesta se enviará a
              ${this.escapeHtml(dto.email)}.
            </p>
          </div>
        `,
      });
      if (this.localMailbox) {
        await saveLocalMail('contact', result.message);
      }
    } catch (error) {
      this.logger.error(
        'Error enviando correo de contacto',
        error instanceof Error ? error.stack : String(error),
      );

      throw new InternalServerErrorException('No se pudo enviar el mensaje');
    }
  }

  private escapeHtml(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }
}
