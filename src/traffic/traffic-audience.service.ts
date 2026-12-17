import { Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { createHash } from 'node:crypto';
import { DataSource } from 'typeorm';
import { PageViewDto } from './page-view.dto';
import { acquisition, clientProfile } from './traffic-profile';

const sessionDimensions = {
  countries: 'country',
  channels: 'channel',
  sources: 'source',
  referrers: 'referrer_host',
  devices: 'device',
  browsers: 'browser',
  systems: 'os',
  languages: 'language',
  entries: 'entry_path',
} as const;

@Injectable()
export class TrafficAudience {
  constructor(private readonly db: DataSource) {}

  async record(view: PageViewDto, request: Request) {
    const { country, device, browser, os } = clientProfile(request);
    const visitorId = view.visitor.toLowerCase();
    const hash = (value: string) => createHash('sha256').update(value).digest();
    const visitor = hash(visitorId);
    const session = hash(visitorId + ':' + view.session.toLowerCase());
    const page = hash(visitorId + ':' + view.view.toLowerCase());
    const { channel, source, medium, campaign, referrer } = acquisition(view);

    await this.db.transaction(async (db) => {
      await db.query(
        `
        INSERT INTO traffic_sessions
          (id, visitor, started_at, entry_path, channel, source, medium, campaign, country, device, browser, os, language, referrer_host)
        VALUES (?, ?, UTC_TIMESTAMP(3), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE id = id
      `,
        [
          session,
          visitor,
          view.path,
          channel,
          source,
          medium,
          campaign,
          country,
          device,
          browser,
          os,
          view.language ?? '',
          referrer,
        ],
      );
      await db.query(
        `
        INSERT INTO traffic_page_views (id, session_id, viewed_at, path)
        VALUES (?, ?, UTC_TIMESTAMP(3), ?) ON DUPLICATE KEY UPDATE id = id
      `,
        [page, session, view.path],
      );
    });
  }

  async summary(start: string) {
    const [visits, viewing, daily, pages, hours, campaigns, origins, dimensions] = await Promise.all([
      this.db.query(
        `
        SELECT COUNT(*) AS sessions, COUNT(DISTINCT session.visitor) AS visitors,
          COUNT(DISTINCT IF(previous.visitor IS NOT NULL, session.visitor, NULL)) AS returningVisitors
        FROM traffic_sessions session
        LEFT JOIN (
          SELECT DISTINCT visitor FROM traffic_sessions WHERE started_at < ?
        ) previous ON previous.visitor = session.visitor
        WHERE session.started_at >= ?
      `,
        [start, start],
      ),
      this.db.query(
        `
        SELECT COALESCE(SUM(totals.views),0) AS views, COUNT(*) AS activeSessions,
          COALESCE(SUM(totals.views = 1),0) AS singlePage
        FROM (
          SELECT session_id, COUNT(*) AS views
          FROM traffic_page_views WHERE viewed_at >= ? GROUP BY session_id
        ) totals
      `,
        [start],
      ),
      this.db.query(
        `
        SELECT DATE_FORMAT(viewed_at, '%Y-%m-%d') AS day,
          COUNT(*) AS views, COUNT(DISTINCT session_id) AS sessions
        FROM traffic_page_views WHERE viewed_at >= ? GROUP BY day ORDER BY day
      `,
        [start],
      ),
      this.db.query(
        `
        SELECT path AS label, COUNT(*) AS count
        FROM traffic_page_views WHERE viewed_at >= ?
        GROUP BY path ORDER BY count DESC, label LIMIT 20
      `,
        [start],
      ),
      this.db.query(
        `
        SELECT HOUR(viewed_at) AS hour, COUNT(*) AS count
        FROM traffic_page_views WHERE viewed_at >= ? GROUP BY hour ORDER BY hour
      `,
        [start],
      ),
      this.db.query(
        `
        SELECT campaign, source, medium, COUNT(*) AS count
        FROM traffic_sessions WHERE started_at >= ? AND campaign <> ''
        GROUP BY campaign, source, medium ORDER BY count DESC, campaign LIMIT 20
      `,
        [start],
      ),
      this.db.query(
        `
        SELECT country, channel, source, entry_path AS path, COUNT(*) AS count
        FROM traffic_sessions WHERE started_at >= ?
        GROUP BY country, channel, source, entry_path
        ORDER BY count DESC, country, channel, source, path LIMIT 20
      `,
        [start],
      ),
      Promise.all(
        Object.entries(sessionDimensions).map(async ([name, column]) => [
          name,
          await this.db.query(
            `
          SELECT \`${column}\` AS label, COUNT(*) AS count, COUNT(DISTINCT visitor) AS visitors
          FROM traffic_sessions WHERE started_at >= ? AND \`${column}\` IS NOT NULL
          GROUP BY \`${column}\` ORDER BY count DESC, label LIMIT 20
        `,
            [start],
          ),
        ]),
      ),
    ]);
    return {
      ...visits[0],
      ...viewing[0],
      daily,
      pages,
      hours,
      campaigns,
      origins,
      ...Object.fromEntries(dimensions),
    };
  }
}
