import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';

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
