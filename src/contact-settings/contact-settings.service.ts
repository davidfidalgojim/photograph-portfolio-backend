import { Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { ContactSettingsEntity } from './contact-settings.entity';

@Injectable()
export class ContactSettingsService {
  constructor(
    @InjectRepository(ContactSettingsEntity)
    private readonly contactSettingsRepository: Repository<ContactSettingsEntity>,
  ) {}


  async findSettings(): Promise<ContactSettingsEntity> {
    let settings = await this.contactSettingsRepository.findOne({
      where: {
        id: 1,
      },
    });

    if (!settings) {
      settings = this.contactSettingsRepository.create({
        id: 1,

        email: '',
      });

      settings = await this.contactSettingsRepository.save(settings);
    }

    return settings;
  }


  async findPublic() {
    const settings = await this.findSettings();

    return {
      email: settings.email,
    };
  }


  async updateEmail(email: string): Promise<ContactSettingsEntity> {
    const settings = await this.findSettings();

    settings.email = email.trim();

    return await this.contactSettingsRepository.save(settings);
  }
}
