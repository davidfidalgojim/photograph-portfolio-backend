import { Controller, Get, Query } from '@nestjs/common';
import { EventImagesService } from './event-images.service';
import { GalleryDto } from './dto/gallery.dto';
@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly images: EventImagesService) {}
  @Get('featured')
  featured() {
    return this.images.featured();
  }

  @Get('photos')
  gallery(@Query() query: GalleryDto) {
    return this.images.gallery(query.page, query.category);
  }
}
