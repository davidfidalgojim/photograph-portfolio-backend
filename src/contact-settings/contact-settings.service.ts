import { Injectable } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { ContactSettingsEntity } from './contact-settings.entity';

import { EditorialSettingsDto } from './dto/editorial-settings.dto';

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
      editorial: settings.editorial ?? {},
    };
  }

  async updateEditorial(dto: EditorialSettingsDto) {
    await this.findSettings();
    const changes = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
    return this.contactSettingsRepository.manager.transaction(async (manager) => {
      const repository = manager.getRepository(ContactSettingsEntity);
      const settings = await repository.findOneOrFail({
        where: { id: 1 },
        lock: { mode: 'pessimistic_write' },
      });
      const editorial = { ...settings.editorial, ...changes };
      await repository.update(1, { editorial });
      return { email: settings.email, editorial };
    });
  }

  async updateEmail(email: string): Promise<ContactSettingsEntity> {
    const settings = await this.findSettings();

    await this.contactSettingsRepository.update(settings.id, { email: email.trim() });
    return this.findSettings();
  }
}
