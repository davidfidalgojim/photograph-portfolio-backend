import type { Request } from 'express';
import { PageViewDto } from './page-view.dto';
import { TrafficAudience } from './traffic-audience.service';
import { Controller, Get, Post, Body, Query, HttpCode, Req, UseGuards } from '@nestjs/common';
import { IsIn, IsInt, IsUUID, Max, Min } from 'class-validator';
import { DataSource } from 'typeorm';
import { createHash } from 'node:crypto';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

const kinds = ['report_click', 'report_open', 'photo_view'] as const;
type TrafficKind = (typeof kinds)[number];

class TrafficHit {
  @IsIn(kinds) kind: TrafficKind;
  @IsInt() @Min(1) @Max(2147483647) id: number;
  @IsUUID('4') visitor: string;
}

@Controller('traffic')
export class TrafficController {
  constructor(
    private readonly db: DataSource,
    private readonly audience: TrafficAudience,
  ) {}

  @Post('page-view')
  @HttpCode(204)
  async pageView(@Body() view: PageViewDto, @Req() request: Request) {
    await this.audience.record(view, request);
  }

  @Post()
  @HttpCode(204)
  async track(@Body() hit: TrafficHit) {
    const target =
      hit.kind === 'photo_view'
        ? 'SELECT image.id FROM event_images image JOIN events event ON event.id = image.event_id WHERE image.id = ? AND event.is_published = 1'
        : 'SELECT id FROM events WHERE id = ? AND is_published = 1';
    const visitor = createHash('sha256').update(hit.visitor.toLowerCase()).digest();
    await this.db.query(
      `
      INSERT INTO traffic_stats (day, kind, target_id, visitor)
      SELECT UTC_DATE(), ?, target.id, ? FROM (${target}) target
      ON DUPLICATE KEY UPDATE hits = hits + 1
    `,
      [hit.kind, visitor, hit.id],
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async dashboard(@Query('days') days?: string) {
    const period = days === '7' ? 7 : days === '90' ? 90 : 30;
    const since = new Date();
    since.setUTCDate(since.getUTCDate() - period + 1);
    const start = since.toISOString().slice(0, 10);
    const [daily, totals, reports, photos, audience] = await Promise.all([
      this.db.query(
        `
        SELECT DATE_FORMAT(day, '%Y-%m-%d') AS day, kind, SUM(hits) AS hits
        FROM traffic_stats WHERE day >= ? GROUP BY day, kind ORDER BY day
      `,
        [start],
      ),
      this.db.query(
        `
        SELECT kind, SUM(hits) AS hits, COUNT(DISTINCT visitor) AS visitors
        FROM traffic_stats WHERE day >= ? GROUP BY kind
      `,
        [start],
      ),
      this.db.query(
        `
        SELECT event.id, event.title_esp AS title,
          COALESCE(SUM(IF(stats.kind = 'report_click', stats.hits, 0)), 0) AS clicks,
          COALESCE(SUM(IF(stats.kind = 'report_open', stats.hits, 0)), 0) AS opens,
          COUNT(DISTINCT IF(stats.kind = 'report_click', stats.visitor, NULL)) AS visitors
        FROM events event LEFT JOIN traffic_stats stats
          ON stats.target_id = event.id AND stats.kind IN ('report_click', 'report_open') AND stats.day >= ?
        WHERE event.is_published = 1 GROUP BY event.id, event.title_esp ORDER BY clicks DESC, opens DESC, event.id DESC
      `,
        [start],
      ),
      this.db.query(
        `
        SELECT image.id, event.id AS reportId, event.title_esp AS report, image.alt_esp AS title, image.secure_url AS url,
          COALESCE(stats.hits, 0) AS views, COALESCE(stats.visitors, 0) AS visitors
        FROM event_images image JOIN events event ON event.id = image.event_id
        LEFT JOIN (
          SELECT target_id, SUM(hits) AS hits, COUNT(DISTINCT visitor) AS visitors
          FROM traffic_stats WHERE kind = 'photo_view' AND day >= ? GROUP BY target_id
        ) stats ON stats.target_id = image.id
        WHERE event.is_published = 1 ORDER BY views DESC, image.id DESC
      `,
        [start],
      ),
      this.audience.summary(start),
    ]);
    return { start, daily, totals, reports, photos, audience };
  }
}
