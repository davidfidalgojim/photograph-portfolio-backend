import { Module } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';

import { SocialLinkEntity } from './social-link.entity';

import { SocialLinksController } from './social-links.controller';
import { SocialLinksService } from './social-link.service';

@Module({
  imports: [TypeOrmModule.forFeature([SocialLinkEntity])],

  controllers: [SocialLinksController],

  providers: [SocialLinksService],

  exports: [SocialLinksService],
})
export class SocialLinksModule {}
