import { ConfigService } from '@nestjs/config';
import { createTransport } from 'nodemailer';
import { ContactSettingsService } from '../contact-settings/contact-settings.service';
import { ContactService } from './contact.service';

jest.mock('nodemailer', () => ({ createTransport: jest.fn() }));

describe('ContactService', () => {
  const sendMail = jest.fn().mockResolvedValue({});
  const findSettings = jest.fn();
  const message = {
    name: 'Persona de prueba',
    email: 'visitante@example.test',
    subject: 'Consulta',
    message: 'Mensaje de prueba',
  };
  let service: ContactService;

  beforeEach(() => {
    jest.clearAllMocks();
    jest
      .mocked(createTransport)
      .mockReturnValue({ sendMail } as unknown as ReturnType<typeof createTransport>);
    service = new ContactService(
      new ConfigService({
        NODE_ENV: 'production',
        SMTP_HOST: 'smtp.example.test',
        SMTP_USER: 'web@example.test',
        SMTP_PASSWORD: 'test',
        SMTP_FROM: 'web@example.test',
        CONTACT_EMAIL: 'reserva@example.test',
      }),
      { findSettings } as unknown as ContactSettingsService,
    );
  });

  it('uses the address displayed on the site and reads updates on each submission', async () => {
    findSettings
      .mockResolvedValueOnce({ email: 'contacto@gmail.com' })
      .mockResolvedValueOnce({ email: 'nuevo@gmail.com' });
    await service.sendContactEmail(message);
    await service.sendContactEmail(message);
    expect(sendMail).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        to: 'contacto@gmail.com',
        from: '"Web Javier Fidalgo" <web@example.test>',
        replyTo: { name: message.name, address: message.email },
      }),
    );
    expect(sendMail).toHaveBeenNthCalledWith(2, expect.objectContaining({ to: 'nuevo@gmail.com' }));
  });

  it('uses the server fallback if the site has no saved email', async () => {
    findSettings.mockResolvedValueOnce({ email: '' });
    await service.sendContactEmail(message);
    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({ to: 'reserva@example.test' }));
  });
});
