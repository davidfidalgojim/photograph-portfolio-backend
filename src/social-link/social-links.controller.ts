import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { SocialLinkEntity } from './social-link.entity';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';
import { SocialLinksService } from './social-link.service';
import { CreateSocialLinkDto } from './dto/create-social-link.dto';
import { UpdateSocialLinkDto } from './dto/update-social-link.dto';

@Controller('social-links')
export class SocialLinksController {
  constructor(private readonly socialLinksService: SocialLinksService) {}

  /*
   * =========================================================
   * Public
   * =========================================================
   *
   * GET /api/social-links/public
   */

  @Get('public')
  async findPublic(): Promise<SocialLinkEntity[]> {
    return await this.socialLinksService.findPublic();
  }

  /*
   * =========================================================
   * Admin - all
   * =========================================================
   *
   * GET /api/social-links
   */

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get()
  async findAll(): Promise<SocialLinkEntity[]> {
    return await this.socialLinksService.findAll();
  }

  /*
   * =========================================================
   * Admin - one
   * =========================================================
   *
   * GET /api/social-links/:id
   */

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe)
    id: number,
  ): Promise<SocialLinkEntity> {
    return await this.socialLinksService.findOne(id);
  }

  /*
   * =========================================================
   * Admin - create
   * =========================================================
   *
   * POST /api/social-links
   */

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  async create(
    @Body()
    dto: CreateSocialLinkDto,
  ): Promise<SocialLinkEntity> {
    return await this.socialLinksService.create(dto);
  }

  /*
   * =========================================================
   * Admin - update
   * =========================================================
   *
   * PATCH /api/social-links/:id
   */

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe)
    id: number,

    @Body()
    dto: UpdateSocialLinkDto,
  ): Promise<SocialLinkEntity> {
    return await this.socialLinksService.update(id, dto);
  }

  /*
   * =========================================================
   * Admin - delete
   * =========================================================
   *
   * DELETE /api/social-links/:id
   */

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseIntPipe)
    id: number,
  ): Promise<void> {
    await this.socialLinksService.remove(id);
  }
}
