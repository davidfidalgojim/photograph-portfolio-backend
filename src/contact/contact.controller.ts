import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import { ContactService } from './contact.service';
import { CreateContactDto } from './dto/create-contact.dto';

@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async sendMessage(@Body() dto: CreateContactDto): Promise<{
    success: boolean;
    message: string;
  }> {
    await this.contactService.sendContactEmail(dto);

    return {
      success: true,
      message: 'Mensaje enviado correctamente',
    };
  }
}
