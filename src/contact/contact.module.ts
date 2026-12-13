import { Module } from '@nestjs/common';
import { ContactController } from './contact.controller';
import { ContactService } from './contact.service';
import { ContactSettingsModule } from '../contact-settings/contact-settings.module';

@Module({
  imports: [ContactSettingsModule],
  controllers: [ContactController],
  providers: [ContactService],
})
export class ContactModule {}
