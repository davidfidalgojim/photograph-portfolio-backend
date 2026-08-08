import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HeroPhoto } from './hero-photo.entity';
import { HeroPhotoController } from './hero-photo.controller';
import { HeroPhotoService } from './hero-photo.service';

@Module({
  imports: [TypeOrmModule.forFeature([HeroPhoto])],

  controllers: [HeroPhotoController],

  providers: [HeroPhotoService],

  exports: [HeroPhotoService],
})
export class HeroPhotoModule {}
